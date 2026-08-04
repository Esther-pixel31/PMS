import uuid
from pydantic import BaseModel, ConfigDict


class ReadSchema(BaseModel):
    """Every 'Read' schema needs from_attributes + an id. Inherit this instead of repeating both."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID