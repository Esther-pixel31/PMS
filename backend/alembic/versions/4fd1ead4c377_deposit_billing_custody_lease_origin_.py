"""deposit billing custody lease origin payment allocation property services

Revision ID: 4fd1ead4c377
Revises: 9087471a46ab
Create Date: 2026-09-20 19:53:46.216884

"""
from alembic import op
import sqlalchemy as sa


revision = '4fd1ead4c377'
down_revision = '9087471a46ab'
branch_labels = None
depends_on = None


def upgrade():
    # ---- Create the other three new enum types before anything references them ----
    # (chargetype is intentionally NOT created here - op.create_table for
    # payment_allocations creates it automatically as part of that column's
    # type, and creating it twice causes a DuplicateObject error)
    sa.Enum('not_required', 'pending', 'invoiced', 'paid', name='depositbillingstatus').create(
        op.get_bind(), checkfirst=True
    )
    sa.Enum('not_held', 'held', 'returned', 'partially_returned', 'withheld', name='depositcustodystatus').create(
        op.get_bind(), checkfirst=True
    )
    sa.Enum('new_tenancy', 'migrated_existing', 'unspecified_legacy', name='leaseorigin').create(
        op.get_bind(), checkfirst=True
    )

    # ---- New table: payment_allocations (creates the chargetype enum automatically) ----
    op.create_table('payment_allocations',
    sa.Column('payment_id', sa.UUID(), nullable=False),
    sa.Column('invoice_id', sa.UUID(), nullable=False),
    sa.Column('charge_type', sa.Enum(
        'water', 'electricity', 'garbage', 'parking', 'security', 'internet',
        'other_recurring', 'other_charges', 'carried_balance', 'penalty',
        'rent', 'deposit', 'overpayment', name='chargetype'
    ), nullable=False),
    sa.Column('amount', sa.Numeric(precision=12, scale=2), nullable=False),
    sa.Column('id', sa.UUID(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    sa.ForeignKeyConstraint(['invoice_id'], ['invoices.id'], ),
    sa.ForeignKeyConstraint(['payment_id'], ['payments.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_payment_allocations_invoice_id'), 'payment_allocations', ['invoice_id'], unique=False)
    op.create_index(op.f('ix_payment_allocations_payment_id'), 'payment_allocations', ['payment_id'], unique=False)

    # ---- Invoice: deposit_amount, defaults to 0 for every existing invoice ----
    op.add_column('invoices', sa.Column('deposit_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))

    # ---- Lease: new deposit/onboarding columns ----
    op.add_column('leases', sa.Column('deposit_held_amount', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0'))
    op.add_column('leases', sa.Column(
        'deposit_billing_status',
        sa.Enum('not_required', 'pending', 'invoiced', 'paid', name='depositbillingstatus'),
        nullable=False, server_default='pending',
    ))
    op.add_column('leases', sa.Column(
        'deposit_custody_status',
        sa.Enum('not_held', 'held', 'returned', 'partially_returned', 'withheld', name='depositcustodystatus'),
        nullable=False, server_default='not_held',
    ))
    op.add_column('leases', sa.Column(
        'lease_origin',
        sa.Enum('new_tenancy', 'migrated_existing', 'unspecified_legacy', name='leaseorigin'),
        nullable=False, server_default='unspecified_legacy',
    ))
    op.add_column('leases', sa.Column('billing_start_date', sa.Date(), nullable=True))

    op.drop_column('leases', 'deposit_status')

    # ---- Property: seven service-toggle booleans, all default False ----
    op.add_column('properties', sa.Column('uses_water', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('properties', sa.Column('uses_garbage', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('properties', sa.Column('uses_electricity', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('properties', sa.Column('uses_parking', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('properties', sa.Column('uses_security', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('properties', sa.Column('uses_internet', sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('properties', sa.Column('uses_other_recurring', sa.Boolean(), nullable=False, server_default='false'))


def downgrade():
    op.drop_column('properties', 'uses_other_recurring')
    op.drop_column('properties', 'uses_internet')
    op.drop_column('properties', 'uses_security')
    op.drop_column('properties', 'uses_parking')
    op.drop_column('properties', 'uses_electricity')
    op.drop_column('properties', 'uses_garbage')
    op.drop_column('properties', 'uses_water')

    # Recreate depositstatus enum type before restoring the column that uses it
    # (it was dropped by a prior migration and no longer exists)
    sa.Enum('held', 'returned', 'partially_returned', 'withheld', name='depositstatus').create(
        op.get_bind(), checkfirst=True
    )
    op.add_column('leases', sa.Column(
        'deposit_status',
        sa.Enum('held', 'returned', 'partially_returned', 'withheld', name='depositstatus'),
        nullable=False, server_default='held',
    ))

    op.drop_column('leases', 'billing_start_date')
    op.drop_column('leases', 'lease_origin')
    op.drop_column('leases', 'deposit_custody_status')
    op.drop_column('leases', 'deposit_billing_status')
    op.drop_column('leases', 'deposit_held_amount')

    op.drop_column('invoices', 'deposit_amount')

    op.drop_index(op.f('ix_payment_allocations_payment_id'), table_name='payment_allocations')
    op.drop_index(op.f('ix_payment_allocations_invoice_id'), table_name='payment_allocations')
    op.drop_table('payment_allocations')

    sa.Enum(name='leaseorigin').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='depositcustodystatus').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='depositbillingstatus').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='chargetype').drop(op.get_bind(), checkfirst=True)