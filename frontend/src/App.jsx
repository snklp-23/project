/**
 * App — root component. Wires the useResources hook to the Dashboard.
 */

import { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import { useResources } from "./hooks/useResources";
import "./App.css";

function App() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const {
    resources,
    summary,
    loading,
    refreshing,
    error,
    refresh,
    filter,
    setFilter,
  } = useResources();

  return (
    <Dashboard
      resources={resources}
      summary={summary}
      loading={loading}
      refreshing={refreshing}
      error={error}
      refresh={refresh}
      filter={filter}
      setFilter={setFilter}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
}

export default App;
