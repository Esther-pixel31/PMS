from pydantic import BaseModel


class GoogleAuthRequest(BaseModel):
    id_token: str
    accepted_terms: bool = False  # required only when this sign-in creates a new account
    organization_name: str | None = None  # used only when creating a new account
    