from sqlalchemy import text
from fastapi import APIRouter, Depends
from sqlalchemy import select, func, Date, cast
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.issue import Issue
from app.models.sync_history import SyncHistory

router = APIRouter()


@router.get("/repositories/{owner}/{repo}/overview")
def get_repository_overview(
    owner: str,
    repo: str,
    db: Session = Depends(get_db),
):
    repository_name = f"{owner}/{repo}"

    # Total issues
    total_issues = db.scalar(
        select(func.count())
        .select_from(Issue)
        .where(Issue.repository == repository_name)
    ) or 0

    # Open issues
    open_issues = db.scalar(
        select(func.count())
        .select_from(Issue)
        .where(
            Issue.repository == repository_name,
            Issue.state == "open",
        )
    ) or 0

    # Closed issues
    closed_issues = db.scalar(
        select(func.count())
        .select_from(Issue)
        .where(
            Issue.repository == repository_name,
            Issue.state == "closed",
        )
    ) or 0

    # Latest synchronization record
    latest_sync = db.scalar(
        select(SyncHistory)
        .where(SyncHistory.repository == repository_name)
        .order_by(SyncHistory.started_at.desc())
        .limit(1)
    )

    latest_sync_data = None

    if latest_sync:
        latest_sync_data = {
            "status": latest_sync.status,
            "started_at": latest_sync.started_at,
            "completed_at": latest_sync.completed_at,
            "fetched": latest_sync.fetched,
            "created": latest_sync.created,
            "updated": latest_sync.updated,
        }

    return {
        "repository": repository_name,
        "issue_statistics": {
            "total": total_issues,
            "open": open_issues,
            "closed": closed_issues,
        },
        "latest_sync": latest_sync_data,
    }


@router.get("/repositories/{owner}/{repo}/trends")
def get_issue_trends(
    owner: str,
    repo: str,
    db: Session = Depends(get_db),
):
    repository_name = f"{owner}/{repo}"

    results = db.execute(
        select(
            cast(Issue.created_at, Date).label("date"),
            func.count(Issue.id).label("issue_count"),
        )
        .where(Issue.repository == repository_name)
        .group_by(cast(Issue.created_at, Date))
        .order_by(cast(Issue.created_at, Date))
    ).all()

    return {
        "repository": repository_name,
        "trends": [
            {
                "date": str(row.date),
                "issue_count": row.issue_count,
            }
            for row in results
        ],
    }


@router.get("/repositories/{owner}/{repo}/labels")
def get_label_analytics(
    owner: str,
    repo: str,
    db: Session = Depends(get_db),
):
    repository_name = f"{owner}/{repo}"

    query = text("""
        SELECT
            label.value AS label,
            COUNT(*) AS issue_count
        FROM issues
        CROSS JOIN LATERAL
            json_array_elements_text(issues.labels) AS label(value)
        WHERE repository = :repository
        GROUP BY label.value
        ORDER BY issue_count DESC, label.value ASC
    """)

    results = db.execute(
        query,
        {"repository": repository_name}
    ).mappings().all()

    return {
        "repository": repository_name,
        "total_labels": len(results),
        "labels": [
            {
                "label": row["label"],
                "issue_count": row["issue_count"],
            }
            for row in results
        ],
    }


@router.get("/repositories/{owner}/{repo}/sync-stats")
def get_sync_analytics(
    owner: str,
    repo: str,
    db: Session = Depends(get_db),
):
    repository_name = f"{owner}/{repo}"

    total_syncs = db.scalar(
        select(func.count())
        .select_from(SyncHistory)
        .where(SyncHistory.repository == repository_name)
    ) or 0

    successful_syncs = db.scalar(
        select(func.count())
        .select_from(SyncHistory)
        .where(
            SyncHistory.repository == repository_name,
            SyncHistory.status == "success",
        )
    ) or 0

    failed_syncs = db.scalar(
        select(func.count())
        .select_from(SyncHistory)
        .where(
            SyncHistory.repository == repository_name,
            SyncHistory.status == "failed",
        )
    ) or 0

    totals = db.execute(
        select(
            func.coalesce(func.sum(SyncHistory.fetched), 0),
            func.coalesce(func.sum(SyncHistory.created), 0),
            func.coalesce(func.sum(SyncHistory.updated), 0),
        ).where(SyncHistory.repository == repository_name)
    ).one()

    return {
        "repository": repository_name,
        "sync_statistics": {
            "total_syncs": total_syncs,
            "successful_syncs": successful_syncs,
            "failed_syncs": failed_syncs,
            "total_fetched": totals[0],
            "total_created": totals[1],
            "total_updated": totals[2],
        },
    }
