import uuid
from sqlalchemy.orm import Session
from app.models.activity_log import ActivityLog


def log_activity(db: Session, action: str, description: str, actor_email: str | None = None, organization_id: uuid.UUID | None = None):
    entry = ActivityLog(
        action=action, description=description,
        actor_email=actor_email, organization_id=organization_id,
    )
    db.add(entry)
    db.commit()