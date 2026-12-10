from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class AnalysisRecord(Base):
    """Database record for persisted BriefReady analyses (SQLite / PostgreSQL compatible)."""

    __tablename__ = "analyses"

    analysis_id = Column(String(64), primary_key=True, index=True)
    brief_id = Column(String(64), unique=True, index=True, nullable=False)
    project_title = Column(String(200), nullable=False)
    analysis_mode = Column(String(24), nullable=False, default="gemini")
    status = Column(String(24), nullable=False, default="draft")
    confirmed_count = Column(Integer, nullable=False, default=0)
    unclear_count = Column(Integer, nullable=False, default=0)
    missing_count = Column(Integer, nullable=False, default=0)
    completeness_score = Column(Integer, nullable=False, default=0)
    payload_json = Column(Text, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

