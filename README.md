# ☁️ AWS Cloud Resource Dashboard

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazonaws&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)

A multi-tier cloud monitoring application that provides a unified dashboard for all your AWS resources. 

**Tech Stack:** React (Vite) → Flask REST API → AWS RDS (MySQL)
**Deployment:** Docker → Kubernetes (Amazon EKS) → AWS ALB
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

## Production Deployment (AWS EKS)

This application is fully containerized and designed to run on AWS Elastic Kubernetes Service (EKS) for high availability and scalability.

### Architecture Highlights
- **Multi-Namespace Design:** Frontend and Backend run in isolated Kubernetes namespaces (`frontend`, `backend`).
- **AWS ALB (IngressGroup):** A single AWS Application Load Balancer handles traffic for both components, routing `/api/*` to the backend and `/*` to the frontend.
- **Cross-Namespace DNS:** The frontend securely communicates with the backend via internal DNS (`backend-service.backend.svc.cluster.local`).
- **Stateless Pods & RDS:** Pods are completely stateless. All persistent data lives in a managed AWS RDS MySQL instance.
- **Autoscaling (HPA):** Horizontal Pod Autoscaler automatically scales frontend and backend pods (2 to 5 replicas) based on CPU/Memory utilization.
- **IRSA (IAM Roles for Service Accounts):** Backend pods securely access the AWS API using a dedicated IAM role attached to a Kubernetes ServiceAccount, eliminating the need for hardcoded AWS credentials.

### Deployment Steps
1. **Provision Infrastructure:** Create an EKS cluster (`eksctl create cluster`) and an AWS RDS MySQL instance in the same VPC.
2. **AWS ALB Controller:** Install the AWS Load Balancer Controller via Helm and configure IAM OIDC to allow Ingress provisioning.
3. **Configure Secrets:** Update `K8's/02-secret.yaml` with your RDS `DATABASE_URL`.
4. **Deploy:** Apply all Kubernetes manifests using the automated script:
   ```bash
   cd K8\'s
   ./deploy.sh
   ```

## AWS Resources Monitored

- **EC2** — Instances (running, stopped, terminated)
- **RDS** — Database instances (available, stopped)
- **S3** — Buckets
- **Lambda** — Functions
- **ELB** — Load Balancers (ALB/NLB)
- **CloudWatch** — Alarms (OK, ALARM, INSUFFICIENT_DATA)
