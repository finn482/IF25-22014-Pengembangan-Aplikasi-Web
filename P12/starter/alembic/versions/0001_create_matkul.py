"""create matkul table

Revision ID: 0001_create_matkul
Revises:
Create Date: 2026-12-07
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_create_matkul"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("kode", sa.String(length=12), nullable=False),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
        sa.CheckConstraint("sks BETWEEN 1 AND 6", name="ck_matkul_sks_range"),
        sa.UniqueConstraint("kode", name="uq_matkul_kode"),
    )


def downgrade() -> None:
    op.drop_table("matkul")
