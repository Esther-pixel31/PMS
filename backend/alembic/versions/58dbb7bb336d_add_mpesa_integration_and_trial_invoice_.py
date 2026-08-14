"""add mpesa integration and trial invoice limits

Revision ID: 58dbb7bb336d
Revises: 95a79170b054
Create Date: 2026-08-14 18:59:41.705552

"""
from alembic import op
import sqlalchemy as sa


revision = '58dbb7bb336d'
down_revision = '95a79170b054'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('organizations', sa.Column('trial_invoice_count', sa.Integer(), nullable=False, server_default='0'))


def downgrade():
    op.drop_column('organizations', 'trial_invoice_count')