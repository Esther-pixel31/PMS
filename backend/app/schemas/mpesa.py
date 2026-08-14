from pydantic import BaseModel


class STKPushRequest(BaseModel):
    phone_number: str


class TrialStatus(BaseModel):
    is_trial: bool
    invoices_used: int
    invoice_limit: int
    invoices_remaining: int
    is_locked: bool