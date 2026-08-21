"""add parking, security, internet, and other recurring fees to unit

Revision ID: 7bc909b0c9d0
Revises: c964a8da4c6a
Create Date: 2026-08-21 12:02:23.179302

"""
from alembic import op
import sqlalchemy as sa


revision = '7bc909b0c9d0'
down_revision = 'c964a8da4c6a'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('units', sa.Column('penalty_fee_per_day', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('units', sa.Column('parking_fee', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('units', sa.Column('security_fee', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('units', sa.Column('internet_fee', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('units', sa.Column('other_recurring_fee', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('units', sa.Column('other_recurring_description', sa.String(), nullable=True))


def downgrade():
    op.drop_column('units', 'other_recurring_description')
    op.drop_column('units', 'other_recurring_fee')
    op.drop_column('units', 'internet_fee')
    op.drop_column('units', 'security_fee')
    op.drop_column('units', 'parking_fee')
    op.drop_column('units', 'penalty_fee_per_day')
