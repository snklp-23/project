# EKS Setup — Frontend + Backend with Internal ALB

## 📁 Files Overview

| File | Purpose |
|------|---------|
| `00-namespace.yaml` | Kubernetes namespace `my-app` |
| `01-configmap.yaml` | Non-sensitive env vars (equivalent of `docker run -e`) |
| `02-secret.yaml` | Sensitive env vars (passwords, keys) |
| `03-backend.yaml` | Backend Deployment + ClusterIP Service |
| `04-frontend.yaml` | Frontend Deployment + ClusterIP Service |
| `05-ingress.yaml` | Internal ALB Ingress (routes `/api` → backend, `/` → frontend) |
| `deploy.sh` | One-shot deploy script |

---

## ✅ Prerequisites

Before deploying, make sure you have:

### 1. kubectl configured for your EKS cluster
```bash
aws eks update-kubeconfig --region <your-region> --name <your-cluster-name>
kubectl get nodes   # should list your worker nodes
```

### 2. AWS Load Balancer Controller installed (required for Ingress)
```bash
# Check if already installed
kubectl get deployment -n kube-system aws-load-balancer-controller

# If NOT installed, follow:
# https://docs.aws.amazon.com/eks/latest/userguide/aws-load-balancer-controller.html
```

---

## 🔧 Before You Deploy — Edit These

### 1. Replace Docker Hub image names
In `03-backend.yaml` and `04-frontend.yaml`:
```yaml
image: your-dockerhub-username/your-backend-image:latest
image: your-dockerhub-username/your-frontend-image:latest
```

### 2. Set your environment variables (the `-e` equivalent)
In `01-configmap.yaml` — add all non-sensitive vars:
```yaml
data:
  INTERNAL_LB_URL: "http://internal-lb.your-domain.internal"
  APP_ENV: "production"
  # ... add more
```

In `02-secret.yaml` — add sensitive vars:
```yaml
stringData:
  DB_PASSWORD: "your-actual-password"
  API_KEY: "your-actual-key"
```

### 3. Set your internal domain in `05-ingress.yaml`
```yaml
- host: app.internal.your-domain.com
```
> Remove the `host:` line entirely to use the raw ALB DNS name instead.

---

## 🚀 Deploy

```bash
chmod +x deploy.sh
./deploy.sh
```

Or manually step by step:
```bash
kubectl apply -f 00-namespace.yaml
kubectl apply -f 01-configmap.yaml
kubectl apply -f 02-secret.yaml
kubectl apply -f 03-backend.yaml
kubectl apply -f 04-frontend.yaml
kubectl apply -f 05-ingress.yaml
```

---

## 🐳 How `docker run -e` Maps to Kubernetes

| Docker | Kubernetes |
|--------|-----------|
| `docker run -e KEY=value` | `env:` in container spec |
| `docker run -e KEY=value` (non-sensitive) | `configMapRef:` → ConfigMap |
| `docker run -e KEY=secret` (sensitive) | `secretRef:` → Secret |

All env vars in `01-configmap.yaml` and `02-secret.yaml` are automatically injected into **both** containers via `envFrom:`.

---

## 🔍 Useful Commands After Deploy

```bash
# Check pods
kubectl get pods -n my-app

# Check env vars inside a pod (verify -e vars are set)
kubectl exec -it <pod-name> -n my-app -- env | grep INTERNAL_LB_URL

# Check ingress / get ALB DNS name
kubectl get ingress -n my-app

# View pod logs
kubectl logs -f deployment/backend  -n my-app
kubectl logs -f deployment/frontend -n my-app

# Restart a deployment (e.g. after updating an image)
kubectl rollout restart deployment/backend  -n my-app
kubectl rollout restart deployment/frontend -n my-app

# Update env var (edit configmap, then restart)
kubectl edit configmap app-config -n my-app
kubectl rollout restart deployment/backend -n my-app
```

---

## 🌐 How Traffic Flows

```
User (internal VPC)
       │
       ▼
  AWS Internal ALB   ← created by Ingress (internal, not public)
       │
       ├─ /api/*  ──────────► backend-service:8080  ──► Backend Pods
       │
       └─ /*  ──────────────► frontend-service:3000 ──► Frontend Pods
                                      │
                              (calls backend via
                           http://backend-service:8080)
```

---

## ⚠️ Common Issues

| Problem | Fix |
|---------|-----|
| Ingress stuck in Pending | AWS Load Balancer Controller not installed |
| Pods in CrashLoopBackOff | Check logs: `kubectl logs <pod> -n my-app` |
| Env var not found in pod | Verify key exists in configmap/secret, then rollout restart |
| ALB not routing correctly | Check health check path in `05-ingress.yaml` |
| Image pull error | Make sure Docker Hub image is public, or add `imagePullSecrets` |
