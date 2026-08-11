"""add deposit amount to unit, add lease renewal

Revision ID: 3a3c7deb2d26
Revises: d71936056738
Create Date: 2026-08-10 23:26:07.272269

"""
from alembic import op
import sqlalchemy as sa


revision = '3a3c7deb2d26'
down_revision = 'd71936056738'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        'units',
        sa.Column('deposit_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'),
    )


def downgrade():
    op.drop_column('units', 'deposit_amount')