
import httpx

from fastapi import APIRouter, HTTPException, Query

from app.services.github_service import fetch_github_issues
from fastapi import Depends
from sqlalchemy.orm import Session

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
    per_page: int = Query(default=30, ge=1, le=100),
    page: int = Query(default=1, ge=1),
    db: Session = Depends(get_db),
):
    try:
        # Fetch issues from GitHub.
        github_issues = fetch_github_issues(
            owner=owner,
            repo=repo,
            state=state,
            per_page=per_page,
            page=page,
        )

        # Save or update them in PostgreSQL.
        result = sync_github_issues(
            db=db,
            owner=owner,
            repo=repo,
            github_issues=github_issues,
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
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

        raise HTTPException(
            status_code=status_code,
            detail=detail
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to GitHub."
        )
