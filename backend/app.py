"""
Flask Application — main entry point.

Routes:
    GET  /api/health             → Health check
    GET  /api/resources          → List all resources (filterable by ?type= and ?status=)
    GET  /api/resources/summary  → Counts grouped by resource type and status
    POST /api/resources/refresh  → Fetch fresh data from AWS, save to DB
"""

import logging
from datetime import datetime, timezone

# pyrefly: ignore [missing-import]
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

import config
from models import db, Resource
from aws_services import fetch_all_resources

# ---------------------------------------------------------------------------
# Logging setup
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------

def create_app():
    """Create and configure the Flask application."""
    app = Flask(
        __name__,
        static_folder="../frontend/dist",    # Serve React build in production
        static_url_path="",
    )

    # Database config
    app.config["SQLALCHEMY_DATABASE_URI"] = config.DATABASE_URL
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = config.SQLALCHEMY_ENGINE_OPTIONS

    # Initialize extensions
    db.init_app(app)
    CORS(app)

    # Create tables on first request
    with app.app_context():
        db.create_all()
        logger.info("Database tables created (if not existing)")

    # Register routes
    register_routes(app)

    return app


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

def register_routes(app):
    """Register all API routes on the Flask app."""

    @app.route("/")
    def serve_frontend():
        """Serve the React frontend (production build)."""
        return send_from_directory(app.static_folder, "index.html")

    @app.route("/api/health", methods=["GET"])
    def health_check():
        """Health check endpoint — verifies the app and DB are up."""
        try:
            db.session.execute(db.text("SELECT 1"))
            db_status = "connected"
        except Exception as e:
            db_status = f"error: {str(e)}"

        return jsonify({
            "status": "ok",
            "database": db_status,
            "region": config.AWS_REGION,
        })

    @app.route("/api/resources", methods=["GET"])
    def get_resources():
        """
        List all resources from the database.
        Optional query params:
            ?type=ec2       → filter by resource type
            ?status=running → filter by status
        """
        query = Resource.query

        # Apply filters
        resource_type = request.args.get("type")
        if resource_type:
            query = query.filter(Resource.resource_type == resource_type)

        status = request.args.get("status")
        if status:
            query = query.filter(Resource.status == status)

        resources = query.order_by(Resource.resource_type, Resource.name).all()

        return jsonify({
            "count": len(resources),
            "resources": [r.to_dict() for r in resources],
        })

    @app.route("/api/resources/summary", methods=["GET"])
    def get_resource_summary():
        """
        Return resource counts grouped by type and status.
        Example response:
        {
            "ec2": {"running": 3, "stopped": 1, "total": 4},
            "rds": {"available": 2, "total": 2},
            ...
            "totals": {"total": 15, "healthy": 10, "warning": 3, "error": 2}
        }
        """
        resources = Resource.query.all()
        summary = {}

        for r in resources:
            if r.resource_type not in summary:
                summary[r.resource_type] = {"total": 0}

            summary[r.resource_type]["total"] += 1

            status = r.status or "unknown"
            summary[r.resource_type][status] = summary[r.resource_type].get(status, 0) + 1

        # Compute overall totals
        healthy_statuses = {"running", "available", "active", "healthy"}
        warning_statuses = {"warning", "insufficient_data", "pending", "creating"}
        error_statuses = {"error", "stopped", "terminated", "failed", "alarm"}

        total = sum(s["total"] for s in summary.values())
        healthy = sum(
            1 for r in resources if r.status in healthy_statuses
        )
        warning = sum(
            1 for r in resources if r.status in warning_statuses
        )
        error = sum(
            1 for r in resources if r.status in error_statuses
        )

        summary["totals"] = {
            "total": total,
            "healthy": healthy,
            "warning": warning,
            "error": error,
        }

        return jsonify(summary)

    @app.route("/api/resources/refresh", methods=["POST"])
    def refresh_resources():
        """
        Fetch fresh data from all AWS services and save to the database.
        Replaces all existing resources with the new snapshot.
        """
        region = request.args.get("region", config.AWS_REGION)

        logger.info(f"Starting resource refresh for region: {region}")

        try:
            # Fetch from AWS
            fetched = fetch_all_resources(region)

            if not fetched:
                return jsonify({
                    "status": "warning",
                    "message": "No resources fetched. Check AWS credentials and region.",
                    "count": 0,
                }), 200

            # Clear old data and insert new snapshot
            Resource.query.delete()

            now = datetime.now(timezone.utc)
            for item in fetched:
                resource = Resource(
                    resource_type=item["resource_type"],
                    resource_id=item["resource_id"],
                    name=item.get("name", ""),
                    status=item.get("status", "unknown"),
                    region=item.get("region", region),
                    details=item.get("details", {}),
                    updated_at=now,
                )
                db.session.add(resource)

            db.session.commit()

            logger.info(f"Saved {len(fetched)} resources to database")
            return jsonify({
                "status": "success",
                "message": f"Fetched and saved {len(fetched)} resources",
                "count": len(fetched),
            })

        except Exception as e:
            db.session.rollback()
            logger.error(f"Error during refresh: {e}")
            return jsonify({
                "status": "error",
                "message": str(e),
            }), 500


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

app = create_app()

if __name__ == "__main__":
    logger.info(f"Starting Cloud Dashboard API on port {config.PORT}")
    app.run(host="0.0.0.0", port=config.PORT, debug=config.FLASK_DEBUG)
