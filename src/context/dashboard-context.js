import { createContext, useContext } from 'react';

// Central Context Reference
export const DashboardContext = createContext(null);

// Custom Hook to consume Dashboard State
export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}

export default DashboardContext;