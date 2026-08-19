"""
Configuration module — loads all settings from environment variables.
Uses python-dotenv to read .env file in development.
"""

import os
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

load_dotenv()


# --- Database ---
# SQLite locally, PostgreSQL on RDS in production
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///cloud_dashboard.db")

# --- AWS ---
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

# --- App ---
FLASK_ENV = os.getenv("FLASK_ENV", "development")
FLASK_DEBUG = FLASK_ENV == "development"
PORT = int(os.getenv("PORT", 5000))

# --- SQLAlchemy engine options (used when DATABASE_URL is PostgreSQL) ---
SQLALCHEMY_ENGINE_OPTIONS = {
    "pool_pre_ping": True,      # Auto-reconnect stale connections
    "pool_recycle": 300,         # Recycle connections every 5 minutes
}
