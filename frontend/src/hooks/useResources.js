/**
 * useResources — custom hook for fetching and polling AWS resources.
 *
 * Usage:
 *   const { resources, summary, loading, error, refresh, filter, setFilter } = useResources();
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { getResources, getResourceSummary, refreshResources } from "../services/api";

const POLL_INTERVAL_MS = 60000; // 60 seconds

export function useResources() {
  const [resources, setResources] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({ type: "", status: "" });
  const intervalRef = useRef(null);

  /** Fetch resources and summary from the backend DB */
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [resData, sumData] = await Promise.all([
        getResources(filter),
        getResourceSummary(),
      ]);
      setResources(resData.resources || []);
      setSummary(sumData || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  /** Trigger a fresh fetch from AWS, then reload from DB */
  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      await refreshResources();
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [fetchData]);

  // Fetch data on mount and when filter changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Set up polling
  useEffect(() => {
    intervalRef.current = setInterval(fetchData, POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [fetchData]);

  return {
    resources,
    summary,
    loading,
    refreshing,
    error,
    refresh,
    filter,
    setFilter,
  };
}
