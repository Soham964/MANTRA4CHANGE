"""add monthly report unique constraint and audit support

Revision ID: 0004_monthly_report_unique_and_audit
Revises: 0003_grants_evidence_tables
Create Date: 2026-06-26 00:00:00.000000
"""
from alembic import op

# revision identifiers, used by Alembic.
revision = '0004_monthly_report_unique_and_audit'
down_revision = '0003_grants_evidence_tables'
branch_labels = None
depends_on = None


def upgrade():
    op.create_unique_constraint(
        'uq_monthly_reports_school_month',
        'monthly_pbl_reports',
        ['school_id', 'reporting_month'],
    )


def downgrade():
    op.drop_constraint('uq_monthly_reports_school_month', 'monthly_pbl_reports', type_='unique')