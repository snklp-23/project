/**
 * StatusBadge — color-coded status indicator.
 * Maps resource status strings to colors:
 *   green  = running, available, active, healthy
 *   yellow = warning, pending, creating, insufficient_data
 *   red    = error, stopped, terminated, failed, alarm
 *   gray   = unknown or anything else
 */

const STATUS_COLORS = {
  // Healthy
  running: "var(--color-healthy)",
  available: "var(--color-healthy)",
  active: "var(--color-healthy)",
  healthy: "var(--color-healthy)",

  // Warning
  warning: "var(--color-warning)",
  pending: "var(--color-warning)",
  creating: "var(--color-warning)",
  insufficient_data: "var(--color-warning)",

  // Error
  error: "var(--color-error)",
  stopped: "var(--color-error)",
  terminated: "var(--color-error)",
  failed: "var(--color-error)",
  alarm: "var(--color-error)",
};

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || "var(--color-muted)";
  const label = status ? status.replace(/_/g, " ") : "unknown";

  return (
    <span className="status-badge" style={{ "--badge-color": color }}>
      <span className="status-dot" />
      {label}
    </span>
  );
}

export default StatusBadge;
