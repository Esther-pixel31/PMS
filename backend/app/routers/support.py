import uuid
from fastapi import APIRouter, HTTPException

from app.core.database import DbSession, save
from app.core.current_org import CurrentOrg
from app.core.current_user import CurrentUser
from app.models.support_ticket import SupportTicket, SupportTicketReply
from app.schemas.support_ticket import TicketCreate, TicketRead, TicketWithReplies, ReplyCreate, ReplyRead

router = APIRouter(prefix="/support", tags=["support"])


@router.get("/tickets", response_model=list[TicketRead])
def list_my_tickets(db: DbSession, org: CurrentOrg):
    return db.query(SupportTicket).filter(SupportTicket.organization_id == org.id).order_by(SupportTicket.created_at.desc()).all()


@router.post("/tickets", response_model=TicketRead, status_code=201)
def create_ticket(payload: TicketCreate, db: DbSession, org: CurrentOrg, user: CurrentUser):
    ticket = SupportTicket(
        organization_id=org.id,
        submitted_by_email=user.email,
        subject=payload.subject,
        description=payload.description,
        priority=payload.priority,
    )
    return save(db, ticket)


@router.get("/tickets/{ticket_id}", response_model=TicketWithReplies)
def get_ticket(ticket_id: uuid.UUID, db: DbSession, org: CurrentOrg):
    ticket = db.query(SupportTicket).filter(
        SupportTicket.id == ticket_id, SupportTicket.organization_id == org.id
    ).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    return TicketWithReplies(
        id=ticket.id, created_at=ticket.created_at, updated_at=ticket.updated_at,
        organization_id=ticket.organization_id, organization_name=org.name,
        submitted_by_email=ticket.submitted_by_email, subject=ticket.subject,
        description=ticket.description, status=ticket.status, priority=ticket.priority,
        replies=[ReplyRead.model_validate(r) for r in ticket.replies],
    )


@router.post("/tickets/{ticket_id}/replies", response_model=ReplyRead, status_code=201)
def reply_to_ticket(ticket_id: uuid.UUID, payload: ReplyCreate, db: DbSession, org: CurrentOrg, user: CurrentUser):
    ticket = db.query(SupportTicket).filter(
        SupportTicket.id == ticket_id, SupportTicket.organization_id == org.id
    ).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    reply = SupportTicketReply(ticket_id=ticket.id, author_email=user.email, is_admin_reply=False, message=payload.message)
    db.add(reply)
    if ticket.status == "resolved":
        ticket.status = "open"  # landlord replying reopens a resolved ticket
    db.commit()
    notify(db, ticket.organization_id, "Support Reply",
       f"Support replied to your ticket: {ticket.subject}",
       link=f"/support/{ticket.id}")
    db.refresh(reply)
    return reply