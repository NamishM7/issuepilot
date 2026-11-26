
import httpx

from fastapi import APIRouter, HTTPException, Query

from sqlalchemy import select, func

from app.models.sync_history import SyncHistory

from app.services.github_service import (
    fetch_github_issues,
    fetch_all_github_issues,
)
from fastapi import Depends
from sqlalchemy.orm import Session
from app.services.sync_history_service import (
    start_sync_history,
    complete_sync_history,
    fail_sync_history,
)
from app.database.connection import get_db
from app.services.github_sync_service import sync_github_issues
router = APIRouter()


@router.get("/repositories/{owner}/{repo}/issues")
def get_github_issues(
    owner: str,
    repo: str,
    state: str = Query(default="all", pattern="^(open|closed|all)$"),
    per_page: int = Query(default=30, ge=1, le=100),
    page: int = Query(default=1, ge=1),
):
    try:
        issues = fetch_github_issues(
            owner=owner,
            repo=repo,
            state=state,
            per_page=per_page,
            page=page,
        )

        return {
            "repository": f"{owner}/{repo}",
            "count": len(issues),
            "issues": issues,
        }

    except ValueError as error:
        raise HTTPException(status_code=500, detail=str(error))

    except httpx.HTTPStatusError as error:
        status_code = error.response.status_code

        if status_code == 401:
            detail = "GitHub authentication failed. Check your token."
        elif status_code == 403:
            detail = "GitHub denied access. Check token permissions or rate limits."
        elif status_code == 404:
            detail = "Repository not found or token cannot access it."
        else:
            detail = f"GitHub API returned status {status_code}."

        raise HTTPException(status_code=status_code, detail=detail)

    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to GitHub. Check your internet connection.",
        )



@router.post("/repositories/{owner}/{repo}/sync")
def sync_repository_issues(
    owner: str,
    repo: str,
    state: str = Query(
        default="all",
        pattern="^(open|closed|all)$"
    ),
    db: Session = Depends(get_db),
):
    repository_name = f"{owner}/{repo}"

    # Create a history record before starting the sync.
    history = start_sync_history(
        db=db,
        repository=repository_name,
    )

    try:
        # Fetch all GitHub issue pages.
        github_issues = fetch_all_github_issues(
            owner=owner,
            repo=repo,
            state=state,
        )

        # Synchronize issues with PostgreSQL.
        result = sync_github_issues(
            db=db,
            owner=owner,
            repo=repo,
            github_issues=github_issues,
        )

        # Mark synchronization as successful.
        complete_sync_history(
            db=db,
            history=history,
            result=result,
        )

        return {
            **result,
            "sync_history_id": str(history.id),
        }

    except ValueError as error:
        fail_sync_history(db, history, str(error))
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )

    except httpx.HTTPStatusError as error:
        status_code = error.response.status_code

        if status_code == 401:
            detail = "GitHub authentication failed."
        elif status_code == 403:
            detail = "GitHub denied access or the rate limit was reached."
        elif status_code == 404:
            detail = "Repository not found or token cannot access it."
        else:
            detail = f"GitHub API returned status {status_code}."

        fail_sync_history(db, history, detail)

        raise HTTPException(
            status_code=status_code,
            detail=detail,
        )

    except httpx.RequestError:
        detail = "Could not connect to GitHub."

        fail_sync_history(db, history, detail)

        raise HTTPException(
            status_code=502,
            detail=detail,
        )

    except Exception as error:
        fail_sync_history(db, history, str(error))

        raise HTTPException(
            status_code=500,
            detail="Synchronization failed. Check sync history for details.",
        )



@router.get("/repositories/{owner}/{repo}/sync-history")
def get_sync_history(
    owner: str,
    repo: str,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    repository_name = f"{owner}/{repo}"

    # Count total history records for this repository.
    count_statement = (
        select(func.count())
        .select_from(SyncHistory)
        .where(SyncHistory.repository == repository_name)
    )

    total = db.scalar(count_statement)

    # Retrieve history records, newest first.
    statement = (
        select(SyncHistory)
        .where(SyncHistory.repository == repository_name)
        .order_by(SyncHistory.started_at.desc())
        .offset(skip)
        .limit(limit)
    )

    history_records = db.scalars(statement).all()

    return {
        "repository": repository_name,
        "total": total,
        "skip": skip,
        "limit": limit,
        "history": [
            {
                "id": str(record.id),
                "repository": record.repository,
                "started_at": record.started_at,
                "completed_at": record.completed_at,
                "status": record.status,
                "fetched": record.fetched,
                "created": record.created,
                "updated": record.updated,
                "error_message": record.error_message,
            }
            for record in history_records
        ],
    }
