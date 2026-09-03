import uuid
from sqlalchemy.orm import Session
from app.models.notification import Notification


def notify(db: Session, organization_id: uuid.UUID, title: str, message: str, link: str | None = None):
    db.add(Notification(organization_id=organization_id, title=title, message=message, link=link))
    db.commit()