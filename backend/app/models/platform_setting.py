from sqlalchemy import Column, String

from app.core.database import Base
from app.models.mixins import UUIDPkMixin, TimestampMixin


class PlatformSetting(Base, UUIDPkMixin, TimestampMixin):
    """Simple key-value store for platform-wide config (SaaS name, support email, etc.)"""
    __tablename__ = "platform_settings"

    key = Column(String, unique=True, nullable=False, index=True)
    value = Column(String, nullable=True)