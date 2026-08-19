"""
Database models — defines the Resource table used to store AWS resource snapshots.
Uses Flask-SQLAlchemy for ORM integration with Flask.
"""

from datetime import datetime, timezone
# pyrefly: ignore [missing-import]
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Resource(db.Model):
    """
    Represents a single AWS resource (EC2 instance, RDS DB, S3 bucket, etc.)
    The 'details' column stores flexible metadata as JSON, so we don't need
    a separate table for each resource type.
    """

    __tablename__ = "resources"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    resource_type = db.Column(db.String(50), nullable=False, index=True)   # ec2, rds, s3, lambda, elb
    resource_id = db.Column(db.String(255), nullable=False)                # AWS resource ID
    name = db.Column(db.String(255), default="")                           # Name tag or identifier
    status = db.Column(db.String(50), default="unknown", index=True)       # running, stopped, available, error
    region = db.Column(db.String(50), nullable=False)                      # AWS region
    details = db.Column(db.JSON, default=dict)                             # Flexible metadata (IPs, ARNs, sizes)
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        """Convert model instance to a plain dictionary for JSON serialization."""
        return {
            "id": self.id,
            "resource_type": self.resource_type,
            "resource_id": self.resource_id,
            "name": self.name,
            "status": self.status,
            "region": self.region,
            "details": self.details or {},
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<Resource {self.resource_type}:{self.resource_id} ({self.status})>"
