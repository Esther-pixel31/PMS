from fastapi import APIRouter, HTTPException, Request

from app.core.database import DbSession
from app.core.current_org import CurrentOrg
from app.core.activity_log import log_activity
from app.core.config import settings
from app.models.organization import Organization
from app.services.mpesa_service import initiate_stk_push
from app.schemas.mpesa import STKPushRequest, TrialStatus

from app.models.mpesa_transaction import MpesaTransaction

router = APIRouter(prefix="/mpesa", tags=["mpesa"])

SUBSCRIPTION_AMOUNT = 100  # KES per month


@router.get("/trial-status", response_model=TrialStatus)
def get_trial_status(org: CurrentOrg):
    is_trial = org.subscription_status == "trial"
    used = org.trial_invoice_count
    limit = settings.trial_invoice_limit
    remaining = max(limit - used, 0)
    return TrialStatus(
        is_trial=is_trial,
        invoices_used=used,
        invoice_limit=limit,
        invoices_remaining=remaining,
        is_locked=settings.trial_invoice_limit_enabled and is_trial and used >= limit,
    )



@router.post("/initiate-payment")
def initiate_payment(payload: STKPushRequest, db: DbSession, org: CurrentOrg):
    try:
        response = initiate_stk_push(
            phone_number=payload.phone_number,
            amount=SUBSCRIPTION_AMOUNT,
            account_reference=str(org.id),
            description=f"{org.name} - Monthly subscription",
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to initiate payment: {str(e)}")

    checkout_id = response.get("CheckoutRequestID")
    if checkout_id:
        db.add(MpesaTransaction(organization_id=org.id, checkout_request_id=checkout_id, status="pending"))
        db.commit()

    log_activity(db, "payment_initiated", f"{org.name} initiated M-Pesa payment of KES {SUBSCRIPTION_AMOUNT}",
                 organization_id=org.id)

    return {"message": "Payment request sent. Check your phone.", "checkout_request_id": checkout_id}

@router.post("/callback")
async def mpesa_callback(request: Request, db: DbSession):
    body = await request.json()
    result = body.get("Body", {}).get("stkCallback", {})
    result_code = result.get("ResultCode")
    checkout_request_id = result.get("CheckoutRequestID")

    transaction = db.query(MpesaTransaction).filter(
        MpesaTransaction.checkout_request_id == checkout_request_id
    ).first()

    if not transaction:
        return {"ResultCode": 0, "ResultDesc": "Accepted"}  # unknown transaction, ignore safely

    if result_code == 0:
        transaction.status = "completed"
        org = db.query(Organization).filter(Organization.id == transaction.organization_id).first()
        if org:
            org.subscription_status = "active"
            org.subscription_plan = "basic"
            log_activity(db, "payment_confirmed", f"{org.name} payment confirmed - account unlocked",
                         organization_id=org.id)
    else:
        transaction.status = "failed"

    db.commit()
    return {"ResultCode": 0, "ResultDesc": "Accepted"}