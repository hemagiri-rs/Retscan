import { createContext, useContext, useState } from 'react';
import { mockPatient, mockReports } from '../data/mockData';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [patient, setPatient]                 = useState(mockPatient);
  const [reports, setReports]                 = useState(mockReports);

  const login = (email, password) => {
    if (email && password) { setIsAuthenticated(true); return true; }
    return false;
  };

  const logout = () => setIsAuthenticated(false);

  const addReport = (report) => {
    const newReport = {
      id:   `RPT-2024-00${reports.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      ...report,
    };
    setReports(prev => [newReport, ...prev]);
    return newReport;
  };

  const updatePatient = (data) => setPatient(prev => ({ ...prev, ...data }));

  return (
    <AppContext.Provider value={{ isAuthenticated, patient, reports, login, logout, addReport, updatePatient, setPatient }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
