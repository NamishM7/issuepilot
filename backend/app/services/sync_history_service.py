
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.sync_history import SyncHistory


def start_sync_history(db: Session, repository: str):
    history = SyncHistory(
        repository=repository,
        status="running",
    )

    db.add(history)
    db.commit()
    db.refresh(history)

    return history


def complete_sync_history(
    db: Session,
    history: SyncHistory,
    result: dict,
):
    history.status = "success"
    history.completed_at = datetime.now(timezone.utc)
    history.fetched = result["fetched"]
    history.created = result["created"]
    history.updated = result["updated"]

    db.commit()
    db.refresh(history)

    return history


def fail_sync_history(
    db: Session,
    history: SyncHistory,
    error_message: str,
):
    history.status = "failed"
    history.completed_at = datetime.now(timezone.utc)
    history.error_message = error_message[:2000]

    db.commit()
    db.refresh(history)

    return history
