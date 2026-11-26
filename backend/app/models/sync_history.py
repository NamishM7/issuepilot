
from uuid import UUID, uuid4
from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    Text,
    DateTime,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class SyncHistory(Base):

    __tablename__ = "sync_history"

    id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    repository: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    fetched: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    created: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    updated: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    error_message: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
