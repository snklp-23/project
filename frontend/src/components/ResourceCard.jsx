/**
 * ResourceCard — summary card for a single AWS resource type.
 * Shows the total count, healthy/warning/error breakdown, and an icon.
 */

const TYPE_ICONS = {
  ec2: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
  ),
  rds: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
  ),
  s3: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
  ),
  lambda: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
  ),
  elb: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M16 3h5v5"></path><path d="M4 20L21 3"></path><path d="M21 16v5h-5"></path><path d="M15 15l6 6"></path><path d="M4 4l5 5"></path></svg>
  ),
  cloudwatch: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
  ),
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

  const icon = TYPE_ICONS[type] || <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg>;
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
      <div className="resource-card__breakdown" style={{ display: 'flex', gap: '4px' }}>
        {healthy > 0 && <span className="status-badge" style={{ "--badge-bg": "var(--bg-app)", "--badge-color": "var(--status-healthy)", "--badge-border": "rgba(16, 185, 129, 0.2)" }}>{healthy} H</span>}
        {warning > 0 && <span className="status-badge" style={{ "--badge-bg": "var(--bg-app)", "--badge-color": "var(--status-warning)", "--badge-border": "rgba(245, 158, 11, 0.2)" }}>{warning} W</span>}
        {errors > 0 &&  <span className="status-badge" style={{ "--badge-bg": "var(--bg-app)", "--badge-color": "var(--status-error)", "--badge-border": "rgba(239, 68, 68, 0.2)" }}>{errors} E</span>}
      </div>
    </button>
  );
}

export default ResourceCard;
