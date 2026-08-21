#!/bin/bash
# EKS Deploy Script — Frontend + Backend (Separate Namespaces)
set -e


echo " Step 1: Create Namespaces"

kubectl apply -f 00-namespace.yaml
kubectl apply -f namespace_backend.yaml

echo " Step 2: Apply Backend resources"

kubectl apply -f 01-configmap.yaml
kubectl apply -f 02-secret.yaml
kubectl apply -f 03-backend.yaml

echo " Step 3: Apply Frontend resources"

kubectl apply -f 04-frontend.yaml

echo " Step 4: Apply Ingress (IngressGroup)"

kubectl apply -f 05-ingress-backend.yaml
kubectl apply -f 05-ingress-frontend.yaml



echo " Step 5: Wait for pods to be ready"

kubectl rollout status deployment/backend  -n backend
kubectl rollout status deployment/frontend -n frontend


echo " Step 6: Show pod status"

kubectl get pods -n backend -o wide
kubectl get pods -n frontend -o wide

echo " Step 7: show svc "

kubectl get svc -n backend
kubectl get svc -n frontend


echo " Step 8: Show Ingress (ALB DNS name)"

kubectl get ingress -n backend
kubectl get ingress -n frontend

echo ""
echo " Deployment complete!"
echo "   The ALB DNS name above is your load balancer URL."
echo "   It may take 1–2 minutes for the ALB to become active."
