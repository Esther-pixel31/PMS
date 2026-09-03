"""add is_archived flag to tenant

Revision ID: 663586188d0f
Revises: 2f64de194084
Create Date: 2026-09-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = '663586188d0f'
down_revision = '2f64de194084'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('tenants', sa.Column('is_archived', sa.Boolean(), nullable=False, server_default=sa.false()))


def downgrade():
    op.drop_column('tenants', 'is_archived')
