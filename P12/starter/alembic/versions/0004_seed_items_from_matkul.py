"""copy existing courses into the UTS item catalog

Revision ID: 0004_seed_items
Revises: 0003_kategori_item
Create Date: 2026-12-08
"""
from typing import Sequence, Union

from alembic import op

revision: str = "0004_seed_items"
down_revision: Union[str, None] = "0003_kategori_item"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        INSERT INTO item (kode, nama, sks, deskripsi, kategori_id)
        SELECT matkul.kode, matkul.nama, matkul.sks, matkul.deskripsi, kategori.id
        FROM matkul
        CROSS JOIN kategori
        WHERE kategori.nama = 'Wajib'
        """
    )


def downgrade() -> None:
    op.execute(
        """
        DELETE FROM item
        WHERE kategori_id = (SELECT id FROM kategori WHERE nama = 'Wajib')
          AND kode IN (SELECT kode FROM matkul)
        """
    )
