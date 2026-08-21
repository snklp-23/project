/**
 * Dashboard — main layout component.
 * Renders summary cards at the top, filter/refresh controls, and the resource table.
 */

import { useState } from "react";
import ResourceCard from "./ResourceCard";
import StatusBadge from "./StatusBadge";

const RESOURCE_TYPES = ["ec2", "rds", "s3", "lambda", "elb", "cloudwatch"];

function Dashboard({ resources, summary, loading, refreshing, error, refresh, filter, setFilter, theme, toggleTheme }) {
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
          <h1 className="dashboard__title">AWS Cloud Monitoring</h1>
          <p className="dashboard__subtitle">
            Overview of your infrastructure health and status
          </p>
        </div>
        <div className="dashboard__actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme" title="Toggle Theme">
            {theme === "light" ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
            )}
          </button>
          <button
            className="btn btn--primary"
            onClick={refresh}
            disabled={refreshing}
            id="refresh-btn"
          >
            {refreshing ? "Refreshing..." : "Refresh Data"}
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
          <span className="stat__label">Total Resources</span>
          <span className="stat__value">{totals.total}</span>
        </div>
        <div className="stat stat--healthy">
          <span className="stat__label">Healthy</span>
          <span className="stat__value">{totals.healthy}</span>
        </div>
        <div className="stat stat--warning">
          <span className="stat__label">Warning</span>
          <span className="stat__value">{totals.warning}</span>
        </div>
        <div className="stat stat--error">
          <span className="stat__label">Error</span>
          <span className="stat__value">{totals.error}</span>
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
              Clear Filter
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
            <div className="empty-state__icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
            </div>
            <p className="empty-state__text">
              No resources found. Click <strong>Refresh Data</strong> to sync with AWS.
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
