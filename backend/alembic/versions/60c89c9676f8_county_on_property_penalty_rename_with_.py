"""county on property, penalty rename with period

Revision ID: 60c89c9676f8
Revises: 40b55e9253f2
Create Date: 2026-09-29 15:14:10.852118

"""
from alembic import op
import sqlalchemy as sa


revision = '60c89c9676f8'
down_revision = '40b55e9253f2'
branch_labels = None
depends_on = None


def upgrade():
    op.drop_constraint('payment_allocations_payment_id_fkey', 'payment_allocations', type_='foreignkey')
    op.create_foreign_key(
        'payment_allocations_payment_id_fkey', 'payment_allocations', 'payments',
        ['payment_id'], ['id'], ondelete='CASCADE',
    )

    op.add_column('properties', sa.Column('county', sa.String(), nullable=True))
    op.alter_column('properties', 'location_id', existing_type=sa.UUID(), nullable=True)
    op.alter_column(
        'properties', 'water_rate_per_unit',
        existing_type=sa.NUMERIC(precision=10, scale=2),
        type_=sa.Numeric(precision=10, scale=1),
        existing_nullable=False,
        existing_server_default=sa.text("'130'::numeric"),
    )

    # Backfill county from the old location name where it matches a real
    # county. Anything that doesn't match (e.g. "Kilimani") is left NULL -
    # the landlord will be prompted to pick a county the next time they edit
    # that property.
    from app.core.kenya_counties import COUNTIES
    lookup = {c.lower(): c for c in COUNTIES}
    conn = op.get_bind()
    rows = conn.execute(sa.text(
        "SELECT p.id, l.location_name FROM properties p "
        "JOIN locations l ON l.id = p.location_id"
    )).fetchall()
    for pid, name in rows:
        match = lookup.get((name or "").strip().lower())
        if match:
            conn.execute(
                sa.text("UPDATE properties SET county = :c WHERE id = :i"),
                {"c": match, "i": pid},
            )

    # Rename, not drop-and-add, so every unit's existing penalty amount survives.
    op.alter_column('units', 'penalty_fee_per_day', new_column_name='penalty_fee')

    sa.Enum('daily', 'weekly', 'monthly', name='penaltyperiod').create(op.get_bind(), checkfirst=True)
    op.add_column(
        'units',
        sa.Column(
            'penalty_period',
            sa.Enum('daily', 'weekly', 'monthly', name='penaltyperiod'),
            nullable=False,
            server_default='daily',
        ),
    )


def downgrade():
    op.drop_column('units', 'penalty_period')
    sa.Enum(name='penaltyperiod').drop(op.get_bind(), checkfirst=True)
    op.alter_column('units', 'penalty_fee', new_column_name='penalty_fee_per_day')

    op.drop_column('properties', 'county')
    op.alter_column(
        'properties', 'water_rate_per_unit',
        existing_type=sa.Numeric(precision=10, scale=1),
        type_=sa.NUMERIC(precision=10, scale=2),
        existing_nullable=False,
        existing_server_default=sa.text("'130'::numeric"),
    )
    op.alter_column('properties', 'location_id', existing_type=sa.UUID(), nullable=False)

    op.drop_constraint('payment_allocations_payment_id_fkey', 'payment_allocations', type_='foreignkey')
    op.create_foreign_key(
        'payment_allocations_payment_id_fkey', 'payment_allocations', 'payments',
        ['payment_id'], ['id'],
    )