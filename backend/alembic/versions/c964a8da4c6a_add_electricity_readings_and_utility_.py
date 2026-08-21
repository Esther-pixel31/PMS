"""add electricity readings and utility fee columns to invoice

Revision ID: c964a8da4c6a
Revises: cf8001bc3af7
Create Date: 2026-08-21 11:49:24.224428

"""
from alembic import op
import sqlalchemy as sa


revision = 'c964a8da4c6a'
down_revision = 'cf8001bc3af7'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('electricity_readings',
    sa.Column('unit_id', sa.UUID(), nullable=False),
    sa.Column('reading_date', sa.Date(), nullable=False),
    sa.Column('previous_reading', sa.Numeric(precision=10, scale=2), nullable=False),
    sa.Column('current_reading', sa.Numeric(precision=10, scale=2), nullable=False),
    sa.Column('rate_per_unit', sa.Numeric(precision=10, scale=2), nullable=False),
    sa.Column('id', sa.UUID(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    sa.ForeignKeyConstraint(['unit_id'], ['units.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_electricity_readings_unit_id'), 'electricity_readings', ['unit_id'], unique=False)
    op.add_column('invoices', sa.Column('electricity_reading_id', sa.UUID(), nullable=True))
    op.add_column('invoices', sa.Column('electricity_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('invoices', sa.Column('parking_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('invoices', sa.Column('security_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('invoices', sa.Column('internet_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('invoices', sa.Column('other_recurring_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.create_foreign_key(None, 'invoices', 'electricity_readings', ['electricity_reading_id'], ['id'])


def downgrade():
    op.drop_constraint(None, 'invoices', type_='foreignkey')
    op.drop_column('invoices', 'other_recurring_amount')
    op.drop_column('invoices', 'internet_amount')
    op.drop_column('invoices', 'security_amount')
    op.drop_column('invoices', 'parking_amount')
    op.drop_column('invoices', 'electricity_amount')
    op.drop_column('invoices', 'electricity_reading_id')
    op.drop_index(op.f('ix_electricity_readings_unit_id'), table_name='electricity_readings')
    op.drop_table('electricity_readings')