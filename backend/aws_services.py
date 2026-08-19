"""
AWS Service Fetchers — pure functions that call AWS APIs and return plain dicts.

Each function:
  1. Creates its own boto3 client (or accepts region as arg)
  2. Paginates through results
  3. Returns a list of standardized dicts: {resource_id, name, status, details}
  4. Handles errors gracefully — returns empty list on failure

Usage:
    resources = fetch_all_resources("us-east-1")
"""

import logging
from concurrent.futures import ThreadPoolExecutor, as_completed

import boto3
from botocore.exceptions import ClientError, NoCredentialsError

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _get_name_tag(tags):
    """Extract the 'Name' tag from a list of AWS tags. Returns '' if not found."""
    if not tags:
        return ""
    for tag in tags:
        if tag.get("Key") == "Name":
            return tag.get("Value", "")
    return ""


# ---------------------------------------------------------------------------
# EC2 Instances
# ---------------------------------------------------------------------------

def fetch_ec2_instances(region):
    """Fetch all EC2 instances in the given region."""
    try:
        client = boto3.client("ec2", region_name=region)
        paginator = client.get_paginator("describe_instances")
        instances = []

        for page in paginator.paginate():
            for reservation in page.get("Reservations", []):
                for inst in reservation.get("Instances", []):
                    instances.append({
                        "resource_type": "ec2",
                        "resource_id": inst["InstanceId"],
                        "name": _get_name_tag(inst.get("Tags")),
                        "status": inst["State"]["Name"],  # running, stopped, terminated, etc.
                        "region": region,
                        "details": {
                            "instance_type": inst.get("InstanceType", ""),
                            "private_ip": inst.get("PrivateIpAddress", ""),
                            "public_ip": inst.get("PublicIpAddress", ""),
                            "launch_time": inst.get("LaunchTime", "").isoformat()
                                if hasattr(inst.get("LaunchTime", ""), "isoformat") else "",
                            "vpc_id": inst.get("VpcId", ""),
                            "subnet_id": inst.get("SubnetId", ""),
                            "az": inst.get("Placement", {}).get("AvailabilityZone", ""),
                        },
                    })

        logger.info(f"Fetched {len(instances)} EC2 instances from {region}")
        return instances

    except (ClientError, NoCredentialsError) as e:
        logger.error(f"Failed to fetch EC2 instances: {e}")
        return []


# ---------------------------------------------------------------------------
# RDS Instances
# ---------------------------------------------------------------------------

def fetch_rds_instances(region):
    """Fetch all RDS database instances in the given region."""
    try:
        client = boto3.client("rds", region_name=region)
        paginator = client.get_paginator("describe_db_instances")
        databases = []

        for page in paginator.paginate():
            for db_inst in page.get("DBInstances", []):
                databases.append({
                    "resource_type": "rds",
                    "resource_id": db_inst["DBInstanceIdentifier"],
                    "name": db_inst["DBInstanceIdentifier"],
                    "status": db_inst["DBInstanceStatus"],  # available, stopped, creating, etc.
                    "region": region,
                    "details": {
                        "engine": db_inst.get("Engine", ""),
                        "engine_version": db_inst.get("EngineVersion", ""),
                        "instance_class": db_inst.get("DBInstanceClass", ""),
                        "endpoint": db_inst.get("Endpoint", {}).get("Address", ""),
                        "port": db_inst.get("Endpoint", {}).get("Port", ""),
                        "storage_gb": db_inst.get("AllocatedStorage", 0),
                        "multi_az": db_inst.get("MultiAZ", False),
                    },
                })

        logger.info(f"Fetched {len(databases)} RDS instances from {region}")
        return databases

    except (ClientError, NoCredentialsError) as e:
        logger.error(f"Failed to fetch RDS instances: {e}")
        return []


# ---------------------------------------------------------------------------
# S3 Buckets
# ---------------------------------------------------------------------------

def fetch_s3_buckets(region):
    """Fetch all S3 buckets. S3 is global, but we tag them with the given region."""
    try:
        client = boto3.client("s3", region_name=region)
        response = client.list_buckets()
        buckets = []

        for bucket in response.get("Buckets", []):
            buckets.append({
                "resource_type": "s3",
                "resource_id": bucket["Name"],
                "name": bucket["Name"],
                "status": "available",
                "region": region,
                "details": {
                    "creation_date": bucket.get("CreationDate", "").isoformat()
                        if hasattr(bucket.get("CreationDate", ""), "isoformat") else "",
                },
            })

        logger.info(f"Fetched {len(buckets)} S3 buckets")
        return buckets

    except (ClientError, NoCredentialsError) as e:
        logger.error(f"Failed to fetch S3 buckets: {e}")
        return []


# ---------------------------------------------------------------------------
# Lambda Functions
# ---------------------------------------------------------------------------

def fetch_lambda_functions(region):
    """Fetch all Lambda functions in the given region."""
    try:
        client = boto3.client("lambda", region_name=region)
        paginator = client.get_paginator("list_functions")
        functions = []

        for page in paginator.paginate():
            for fn in page.get("Functions", []):
                functions.append({
                    "resource_type": "lambda",
                    "resource_id": fn["FunctionName"],
                    "name": fn["FunctionName"],
                    "status": fn.get("State", "Active").lower(),
                    "region": region,
                    "details": {
                        "runtime": fn.get("Runtime", ""),
                        "memory_mb": fn.get("MemorySize", 0),
                        "timeout_sec": fn.get("Timeout", 0),
                        "last_modified": fn.get("LastModified", ""),
                        "arn": fn.get("FunctionArn", ""),
                    },
                })

        logger.info(f"Fetched {len(functions)} Lambda functions from {region}")
        return functions

    except (ClientError, NoCredentialsError) as e:
        logger.error(f"Failed to fetch Lambda functions: {e}")
        return []


# ---------------------------------------------------------------------------
# Elastic Load Balancers (ELBv2 — ALB/NLB)
# ---------------------------------------------------------------------------

def fetch_load_balancers(region):
    """Fetch all Application and Network Load Balancers in the given region."""
    try:
        client = boto3.client("elbv2", region_name=region)
        paginator = client.get_paginator("describe_load_balancers")
        lbs = []

        for page in paginator.paginate():
            for lb in page.get("LoadBalancers", []):
                lbs.append({
                    "resource_type": "elb",
                    "resource_id": lb["LoadBalancerName"],
                    "name": lb["LoadBalancerName"],
                    "status": (lb.get("State", {}).get("Code", "unknown")).lower(),
                    "region": region,
                    "details": {
                        "type": lb.get("Type", ""),
                        "scheme": lb.get("Scheme", ""),
                        "dns_name": lb.get("DNSName", ""),
                        "vpc_id": lb.get("VpcId", ""),
                        "arn": lb.get("LoadBalancerArn", ""),
                    },
                })

        logger.info(f"Fetched {len(lbs)} load balancers from {region}")
        return lbs

    except (ClientError, NoCredentialsError) as e:
        logger.error(f"Failed to fetch load balancers: {e}")
        return []


# ---------------------------------------------------------------------------
# CloudWatch Alarms
# ---------------------------------------------------------------------------

def fetch_cloudwatch_alarms(region):
    """Fetch all CloudWatch alarms in the given region."""
    try:
        client = boto3.client("cloudwatch", region_name=region)
        paginator = client.get_paginator("describe_alarms")
        alarms = []

        for page in paginator.paginate():
            for alarm in page.get("MetricAlarms", []):
                state = alarm.get("StateValue", "INSUFFICIENT_DATA").lower()
                # Map CloudWatch states to simple status
                status_map = {
                    "ok": "healthy",
                    "alarm": "error",
                    "insufficient_data": "warning",
                }
                alarms.append({
                    "resource_type": "cloudwatch",
                    "resource_id": alarm["AlarmName"],
                    "name": alarm["AlarmName"],
                    "status": status_map.get(state, "unknown"),
                    "region": region,
                    "details": {
                        "metric": alarm.get("MetricName", ""),
                        "namespace": alarm.get("Namespace", ""),
                        "state_reason": alarm.get("StateReason", ""),
                        "threshold": alarm.get("Threshold", 0),
                        "arn": alarm.get("AlarmArn", ""),
                    },
                })

        logger.info(f"Fetched {len(alarms)} CloudWatch alarms from {region}")
        return alarms

    except (ClientError, NoCredentialsError) as e:
        logger.error(f"Failed to fetch CloudWatch alarms: {e}")
        return []


# ---------------------------------------------------------------------------
# Orchestrator — fetches ALL resource types in parallel
# ---------------------------------------------------------------------------

# All fetcher functions in one list for easy iteration
ALL_FETCHERS = [
    fetch_ec2_instances,
    fetch_rds_instances,
    fetch_s3_buckets,
    fetch_lambda_functions,
    fetch_load_balancers,
    fetch_cloudwatch_alarms,
]


def fetch_all_resources(region):
    """
    Fetch all AWS resources in parallel using a thread pool.
    Returns a flat list of resource dicts.
    """
    all_resources = []

    with ThreadPoolExecutor(max_workers=len(ALL_FETCHERS)) as executor:
        future_to_fetcher = {
            executor.submit(fetcher, region): fetcher.__name__
            for fetcher in ALL_FETCHERS
        }

        for future in as_completed(future_to_fetcher):
            fetcher_name = future_to_fetcher[future]
            try:
                resources = future.result()
                all_resources.extend(resources)
            except Exception as e:
                logger.error(f"Unexpected error in {fetcher_name}: {e}")

    logger.info(f"Total resources fetched: {len(all_resources)}")
    return all_resources
