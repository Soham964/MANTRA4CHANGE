"""add grants and evidence tables

Revision ID: 0003_grants_evidence_tables
Revises: 0002_import_and_audit_tables
Create Date: 2026-06-25 00:40:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '0003_grants_evidence_tables'
down_revision = '0002_import_and_audit_tables'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'grant_profiles',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('grant_code', sa.String(), nullable=False),
        sa.Column('grant_name', sa.String(), nullable=False),
        sa.Column('start_date', sa.DateTime(), nullable=True),
        sa.Column('end_date', sa.DateTime(), nullable=True),
        sa.Column('budget', sa.Numeric(14,2), nullable=True),
        sa.Column('currency', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.UniqueConstraint('grant_code', name='uq_grant_profiles_code')
    )
    op.create_index('ix_grant_profiles_code', 'grant_profiles', ['grant_code'], unique=False)

    op.create_table(
        'grant_performances',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('grant_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('reporting_month', sa.String(), nullable=False),
        sa.Column('indicator', sa.String(), nullable=False),
        sa.Column('value', sa.Numeric(12,4), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    )
    op.create_index('ix_grant_performances_grant_month', 'grant_performances', ['grant_id','reporting_month'], unique=False)

    op.create_table(
        'grant_report_materials',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('grant_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('material_type', sa.String(), nullable=False),
        sa.Column('reference', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    )
    op.create_index('ix_grant_report_materials_grant', 'grant_report_materials', ['grant_id'], unique=False)

    op.create_table(
        'evidence_assets',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('school_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('grant_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('evidence_key', sa.String(), nullable=False),
        sa.Column('media_path', sa.String(), nullable=True),
        sa.Column('metadata', postgresql.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
    )
    op.create_index('ix_evidence_assets_key', 'evidence_assets', ['evidence_key'], unique=False)
    op.create_index('ix_evidence_assets_school', 'evidence_assets', ['school_id'], unique=False)


def downgrade():
    op.drop_index('ix_evidence_assets_school', table_name='evidence_assets')
    op.drop_index('ix_evidence_assets_key', table_name='evidence_assets')
    op.drop_table('evidence_assets')
    op.drop_index('ix_grant_report_materials_grant', table_name='grant_report_materials')
    op.drop_table('grant_report_materials')
    op.drop_index('ix_grant_performances_grant_month', table_name='grant_performances')
    op.drop_table('grant_performances')
    op.drop_index('ix_grant_profiles_code', table_name='grant_profiles')
    op.drop_table('grant_profiles')
