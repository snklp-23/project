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
  running: "var(--status-healthy)",
  available: "var(--status-healthy)",
  active: "var(--status-healthy)",
  healthy: "var(--status-healthy)",

  // Warning
  warning: "var(--status-warning)",
  pending: "var(--status-warning)",
  creating: "var(--status-warning)",
  insufficient_data: "var(--status-warning)",

  // Error
  error: "var(--status-error)",
  stopped: "var(--status-error)",
  terminated: "var(--status-error)",
  failed: "var(--status-error)",
  alarm: "var(--status-error)",
};

const STATUS_BG = {
  // Healthy
  running: "rgba(16, 185, 129, 0.1)",
  available: "rgba(16, 185, 129, 0.1)",
  active: "rgba(16, 185, 129, 0.1)",
  healthy: "rgba(16, 185, 129, 0.1)",

  // Warning
  warning: "rgba(245, 158, 11, 0.1)",
  pending: "rgba(245, 158, 11, 0.1)",
  creating: "rgba(245, 158, 11, 0.1)",
  insufficient_data: "rgba(245, 158, 11, 0.1)",

  // Error
  error: "rgba(239, 68, 68, 0.1)",
  stopped: "rgba(239, 68, 68, 0.1)",
  terminated: "rgba(239, 68, 68, 0.1)",
  failed: "rgba(239, 68, 68, 0.1)",
  alarm: "rgba(239, 68, 68, 0.1)",
};

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || "var(--text-muted)";
  const bg = STATUS_BG[status] || "var(--bg-surface-hover)";
  const label = status ? status.replace(/_/g, " ") : "unknown";

  return (
    <span className="status-badge" style={{ "--badge-color": color, "--badge-bg": bg, "--badge-border": bg }}>
      <span className="status-dot" />
      {label}
    </span>
  );
}

export default StatusBadge;
