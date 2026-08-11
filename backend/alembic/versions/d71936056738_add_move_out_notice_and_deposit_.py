"""add move-out notice and deposit resolution to leases

Revision ID: d71936056738
Revises: 269c2970eed9
Create Date: 2026-08-10 23:04:29.040526

"""
from alembic import op
import sqlalchemy as sa


revision = 'd71936056738'
down_revision = '269c2970eed9'
branch_labels = None
depends_on = None


def upgrade():
    # Add the missing 'notice_given' value to the existing leasestatus enum
    op.execute("ALTER TYPE leasestatus ADD VALUE IF NOT EXISTS 'notice_given'")

    # Create the new depositstatus enum type before using it
    sa.Enum('held', 'returned', 'partially_returned', 'withheld', name='depositstatus').create(
        op.get_bind(), checkfirst=True
    )

    op.add_column('leases', sa.Column('notice_given_date', sa.Date(), nullable=True))
    op.add_column('leases', sa.Column('planned_move_out_date', sa.Date(), nullable=True))
    op.add_column(
        'leases',
        sa.Column(
            'deposit_status',
            sa.Enum('held', 'returned', 'partially_returned', 'withheld', name='depositstatus'),
            nullable=False,
            server_default='held',  # existing leases default to "deposit still held"
        ),
    )
    op.add_column('leases', sa.Column('deposit_returned_amount', sa.Numeric(precision=12, scale=2), nullable=True))
    op.add_column('leases', sa.Column('inspection_notes', sa.Text(), nullable=True))


def downgrade():
    op.drop_column('leases', 'inspection_notes')
    op.drop_column('leases', 'deposit_returned_amount')
    op.drop_column('leases', 'deposit_status')
    op.drop_column('leases', 'planned_move_out_date')
    op.drop_column('leases', 'notice_given_date')

    sa.Enum(name='depositstatus').drop(op.get_bind(), checkfirst=True)