"""add terms acceptance to user

Revision ID: 7a1c2e9d4b3f
Revises: 60c89c9676f8
Create Date: 2026-10-08 16:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = '7a1c2e9d4b3f'
down_revision = '60c89c9676f8'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('users', sa.Column('terms_accepted_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('users', sa.Column('terms_version', sa.String(), nullable=True))


def downgrade():
    op.drop_column('users', 'terms_version')
    op.drop_column('users', 'terms_accepted_at')
