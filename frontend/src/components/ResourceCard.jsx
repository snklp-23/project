/**
 * ResourceCard — summary card for a single AWS resource type.
 * Shows the total count, healthy/warning/error breakdown, and an icon.
 */

const TYPE_ICONS = {
  ec2: "🖥️",
  rds: "🗄️",
  s3: "📦",
  lambda: "⚡",
  elb: "🔀",
  cloudwatch: "🔔",
};

const TYPE_LABELS = {
  ec2: "EC2 Instances",
  rds: "RDS Databases",
  s3: "S3 Buckets",
  lambda: "Lambda Functions",
  elb: "Load Balancers",
  cloudwatch: "CloudWatch Alarms",
};

function ResourceCard({ type, data, isActive, onClick }) {
  if (!data) return null;

  const icon = TYPE_ICONS[type] || "☁️";
  const label = TYPE_LABELS[type] || type.toUpperCase();
  const total = data.total || 0;

  // Count healthy/warning/error from the data object
  const healthyStatuses = ["running", "available", "active", "healthy"];
  const warningStatuses = ["warning", "pending", "creating", "insufficient_data"];
  const errorStatuses = ["error", "stopped", "terminated", "failed", "alarm"];

  const countByGroup = (statuses) =>
    statuses.reduce((sum, s) => sum + (data[s] || 0), 0);

  const healthy = countByGroup(healthyStatuses);
  const warning = countByGroup(warningStatuses);
  const errors = countByGroup(errorStatuses);

  return (
    <button
      className={`resource-card ${isActive ? "resource-card--active" : ""}`}
      onClick={() => onClick(type)}
      type="button"
    >
      <div className="resource-card__icon">{icon}</div>
      <div className="resource-card__info">
        <div className="resource-card__label">{label}</div>
        <div className="resource-card__count">{total}</div>
      </div>
      <div className="resource-card__breakdown">
        {healthy > 0 && <span className="breakdown-dot breakdown-dot--healthy">{healthy}</span>}
        {warning > 0 && <span className="breakdown-dot breakdown-dot--warning">{warning}</span>}
        {errors > 0 && <span className="breakdown-dot breakdown-dot--error">{errors}</span>}
      </div>
    </button>
  );
}

export default ResourceCard;
