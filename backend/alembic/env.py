from logging.config import fileConfig
import os
import sys
from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context
from configparser import NoSectionError, NoOptionError

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Interpret the config file for Python logging when those sections exist.
try:
    fileConfig(config.config_file_name)
except (KeyError, NoSectionError, NoOptionError):
    pass

# add your model's MetaData object here
from app.db.base import Base
# ensure models are imported so Alembic autogenerate sees them
from app import models  # noqa: F401
from app import models_imports  # noqa: F401
from app import models_grants  # noqa: F401
from app import models_evidence  # noqa: F401

target_metadata = Base.metadata


def run_migrations_offline():
    url = config.get_main_option("sqlalchemy.url")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True)

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
