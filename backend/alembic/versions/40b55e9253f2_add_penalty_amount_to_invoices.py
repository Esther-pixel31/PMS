"""add penalty amount to invoices

Revision ID: 40b55e9253f2
Revises: 4fd1ead4c377
Create Date: 2026-09-20 22:15:05.027503
"""

from alembic import op
import sqlalchemy as sa


revision = "40b55e9253f2"
down_revision = "4fd1ead4c377"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "invoices",
        sa.Column(
            "penalty_amount",
            sa.Numeric(precision=12, scale=2),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )


def downgrade():
    op.drop_column("invoices", "penalty_amount")