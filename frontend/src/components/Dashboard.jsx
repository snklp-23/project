/**
 * Dashboard — main layout component.
 * Renders summary cards at the top, filter/refresh controls, and the resource table.
 */

import { useState } from "react";
import ResourceCard from "./ResourceCard";
import StatusBadge from "./StatusBadge";

const RESOURCE_TYPES = ["ec2", "rds", "s3", "lambda", "elb", "cloudwatch"];

function Dashboard({ resources, summary, loading, refreshing, error, refresh, filter, setFilter }) {
  const [expandedRow, setExpandedRow] = useState(null);

  const handleCardClick = (type) => {
    // Toggle: click same card again to clear filter
    setFilter((prev) => ({
      ...prev,
      type: prev.type === type ? "" : type,
    }));
  };

  const toggleRow = (id) => {
    setExpandedRow((prev) => (prev === id ? null : id));
  };

  const totals = summary.totals || { total: 0, healthy: 0, warning: 0, error: 0 };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard__header">
        <div className="dashboard__title-section">
          <h1 className="dashboard__title">☁️ Cloud Resource Dashboard</h1>
          <p className="dashboard__subtitle">
            Monitor all your AWS resources in one place
          </p>
        </div>
        <div className="dashboard__actions">
          <button
            className="btn btn--primary"
            onClick={refresh}
            disabled={refreshing}
            id="refresh-btn"
          >
            {refreshing ? "⟳ Refreshing..." : "⟳ Refresh from AWS"}
          </button>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="alert alert--error" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Overall stats bar */}
      <div className="stats-bar">
        <div className="stat">
          <span className="stat__value">{totals.total}</span>
          <span className="stat__label">Total Resources</span>
        </div>
        <div className="stat stat--healthy">
          <span className="stat__value">{totals.healthy}</span>
          <span className="stat__label">Healthy</span>
        </div>
        <div className="stat stat--warning">
          <span className="stat__value">{totals.warning}</span>
          <span className="stat__label">Warning</span>
        </div>
        <div className="stat stat--error">
          <span className="stat__value">{totals.error}</span>
          <span className="stat__label">Error</span>
        </div>
      </div>

      {/* Resource type cards */}
      <section className="card-grid">
        {RESOURCE_TYPES.map((type) => (
          <ResourceCard
            key={type}
            type={type}
            data={summary[type]}
            isActive={filter.type === type}
            onClick={handleCardClick}
          />
        ))}
      </section>

      {/* Resource table */}
      <section className="table-section">
        <div className="table-header">
          <h2 className="table-title">
            {filter.type ? `${filter.type.toUpperCase()} Resources` : "All Resources"}
          </h2>
          {filter.type && (
            <button className="btn btn--ghost" onClick={() => setFilter({ type: "", status: "" })}>
              ✕ Clear Filter
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading resources...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state__icon">📭</p>
            <p className="empty-state__text">
              No resources found. Click <strong>"Refresh from AWS"</strong> to fetch your resources.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="resource-table" id="resource-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Resource ID</th>
                  <th>Status</th>
                  <th>Region</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <>
                    <tr
                      key={r.id}
                      className={`resource-row ${expandedRow === r.id ? "resource-row--expanded" : ""}`}
                      onClick={() => toggleRow(r.id)}
                    >
                      <td>
                        <span className="type-badge">{r.resource_type}</span>
                      </td>
                      <td className="cell-name">{r.name || "—"}</td>
                      <td className="cell-id">{r.resource_id}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>{r.region}</td>
                      <td className="cell-time">
                        {r.updated_at ? new Date(r.updated_at).toLocaleTimeString() : "—"}
                      </td>
                    </tr>
                    {expandedRow === r.id && (
                      <tr key={`${r.id}-details`} className="detail-row">
                        <td colSpan="6">
                          <div className="detail-content">
                            <h4>Details</h4>
                            <div className="detail-grid">
                              {Object.entries(r.details || {}).map(([key, value]) => (
                                <div key={key} className="detail-item">
                                  <span className="detail-key">{key.replace(/_/g, " ")}</span>
                                  <span className="detail-value">{String(value) || "—"}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
