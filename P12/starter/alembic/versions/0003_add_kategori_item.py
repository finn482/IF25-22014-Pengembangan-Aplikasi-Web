"""create kategori and item tables for the UTS case study

Revision ID: 0003_kategori_item
Revises: 0002_add_deskripsi
Create Date: 2026-12-08
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_kategori_item"
down_revision: Union[str, None] = "0002_add_deskripsi"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "kategori",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("nama", sa.String(length=80), nullable=False),
        sa.Column("deskripsi", sa.Text(), nullable=True),
        sa.UniqueConstraint("nama", name="uq_kategori_nama"),
    )
    op.create_table(
        "item",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("kode", sa.String(length=12), nullable=False),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
        sa.Column("deskripsi", sa.Text(), nullable=True),
        sa.Column("kategori_id", sa.Integer(), nullable=False),
        sa.CheckConstraint("sks BETWEEN 1 AND 6", name="ck_item_sks_range"),
        sa.ForeignKeyConstraint(
            ["kategori_id"], ["kategori.id"], ondelete="RESTRICT"
        ),
        sa.UniqueConstraint("kode", name="uq_item_kode"),
    )
    op.bulk_insert(
        sa.table("kategori", sa.column("nama", sa.String(length=80))),
        [{"nama": "Wajib"}, {"nama": "Pilihan"}],
    )


def downgrade() -> None:
    op.drop_table("item")
    op.drop_table("kategori")
