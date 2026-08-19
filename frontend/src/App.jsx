/**
 * App — root component. Wires the useResources hook to the Dashboard.
 */

import Dashboard from "./components/Dashboard";
import { useResources } from "./hooks/useResources";
import "./App.css";

function App() {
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
    />
  );
}

export default App;
