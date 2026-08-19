# AWS Cloud Resource Dashboard

A basic multi-tier application that shows all your AWS cloud resources in a single dashboard for debugging and monitoring.

**Tech Stack:** React (Vite) → Flask REST API → AWS RDS (PostgreSQL)

## Project Structure

```
Project/
├── backend/
│   ├── app.py              # Flask app — all routes
│   ├── models.py           # SQLAlchemy Resource model
│   ├── aws_services.py     # AWS fetcher functions (boto3)
│   ├── config.py           # Configuration from env vars
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Example environment variables
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Root component
│   │   ├── App.css         # All styles (dark theme)
│   │   ├── components/     # Dashboard, ResourceCard, StatusBadge
│   │   ├── hooks/          # useResources custom hook
│   │   └── services/       # API client
│   ├── vite.config.js      # Dev server + API proxy
│   └── package.json
└── README.md
```

## Quick Start

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate         # Linux/Mac
pip install -r requirements.txt

# Copy and edit environment variables
cp .env.example .env

# Start the Flask server
python app.py
```

The backend runs on `http://localhost:5000`. It uses **SQLite** by default for local development.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to the Flask backend.

### 3. Open the Dashboard

Go to `http://localhost:5173` and click **"Refresh from AWS"** to fetch your resources.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///cloud_dashboard.db` | Database connection string |
| `AWS_REGION` | `us-east-1` | AWS region to monitor |
| `AWS_ACCESS_KEY_ID` | (from ~/.aws) | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | (from ~/.aws) | AWS secret key |
| `FLASK_ENV` | `development` | Flask environment |
| `PORT` | `5000` | Flask server port |

## Production (on EC2)

```bash
# Set DATABASE_URL to your RDS PostgreSQL endpoint
export DATABASE_URL="postgresql://user:pass@your-rds-endpoint:5432/cloud_dashboard"

# Build React frontend
cd frontend && npm run build

# Run Flask with gunicorn (serves React build automatically)
cd backend
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## AWS Resources Monitored

- **EC2** — Instances (running, stopped, terminated)
- **RDS** — Database instances (available, stopped)
- **S3** — Buckets
- **Lambda** — Functions
- **ELB** — Load Balancers (ALB/NLB)
- **CloudWatch** — Alarms (OK, ALARM, INSUFFICIENT_DATA)
