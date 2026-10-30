"""rename admin role to landlord, add tenant role

Revision ID: 6674ba3ed00a
Revises: 2ada2b7b616a
Create Date: 2026-08-16 17:57:43.446156

"""
from alembic import op
import sqlalchemy as sa


revision = '6674ba3ed00a'
down_revision = '2ada2b7b616a'
branch_labels = None
depends_on = None


def _label_exists(label: str) -> str:
    return (
        "EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid "
        f"WHERE t.typname = 'userrole' AND e.enumlabel = '{label}')"
    )


def upgrade():
    # Autogenerate doesn't detect enum changes, so this migration was originally empty and existing
    # databases were fixed by hand. Written to be safe on any database state.
    op.execute(f"""
        DO $$
        BEGIN
            IF {_label_exists('admin')} AND NOT {_label_exists('landlord')} THEN
                ALTER TYPE userrole RENAME VALUE 'admin' TO 'landlord';
            END IF;
        END $$;
    """)
    op.execute("ALTER TYPE userrole ADD VALUE IF NOT EXISTS 'landlord'")
    op.execute("ALTER TYPE userrole ADD VALUE IF NOT EXISTS 'tenant'")


def downgrade():
    # Postgres can't drop enum values, so only the rename is undone.
    op.execute(f"""
        DO $$
        BEGIN
            IF {_label_exists('landlord')} AND NOT {_label_exists('admin')} THEN
                ALTER TYPE userrole RENAME VALUE 'landlord' TO 'admin';
            END IF;
        END $$;
    """)
