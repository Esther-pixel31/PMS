"""add penalty grace days to unit

Revision ID: fc8f988e05e4
Revises: 30ea9d77ffd6
Create Date: 2026-09-03 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = 'fc8f988e05e4'
down_revision = '30ea9d77ffd6'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('units', sa.Column('penalty_grace_days', sa.Integer(), nullable=False, server_default='0'))


def downgrade():
    op.drop_column('units', 'penalty_grace_days')
