import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.models.notification import Notification
from app.schemas.notification import NotificationRead, UnreadCount

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/", response_model=list[NotificationRead])
def list_notifications(db: DbSession, org: CurrentOrg):
    return (
        db.query(Notification)
        .filter(Notification.organization_id == org.id)
        .order_by(Notification.created_at.desc())
        .limit(30)
        .all()
    )


@router.get("/unread-count", response_model=UnreadCount)
def unread_count(db: DbSession, org: CurrentOrg):
    count = db.query(Notification).filter(
        Notification.organization_id == org.id, Notification.is_read == False
    ).count()
    return UnreadCount(count=count)


@router.patch("/{notification_id}/read", response_model=NotificationRead)
def mark_read(notification_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    n = db.query(Notification).filter(
        Notification.id == notification_id, Notification.organization_id == org.id
    ).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    n.is_read = True
    db.commit()
    db.refresh(n)
    return n


@router.patch("/mark-all-read")
def mark_all_read(db: DbSession, org: CurrentOrg):
    db.query(Notification).filter(
        Notification.organization_id == org.id, Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read"}