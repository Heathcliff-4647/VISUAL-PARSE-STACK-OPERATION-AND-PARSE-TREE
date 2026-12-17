import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ParsingProvider } from './context/ParsingContext';

// Layout Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Footer from './components/Footer';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import InputConfiguration from './pages/InputConfiguration';
import StackOperations from './pages/StackOperations';
import ParseTree from './pages/ParseTree';
import GrammarAnalysis from './pages/GrammarAnalysis';
import ParsingTables from './pages/ParsingTables';
import History from './pages/History';
import HistoryDetails from './pages/HistoryDetails';
import Reports from './pages/Reports';
import Documentation from './pages/Documentation';
import Settings from './pages/Settings';

// Protected Route Guard
const ProtectedLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center text-gray-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs uppercase tracking-widest font-mono">Authenticating ParserViz...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-gray-100 flex flex-col">
      <Sidebar />
      <div className="pl-64 flex flex-col flex-1 min-h-screen">
        <Header />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/configure" element={<InputConfiguration />} />
            <Route path="/grammar-analysis" element={<GrammarAnalysis />} />
            <Route path="/visualizations/stack" element={<StackOperations />} />
            <Route path="/visualizations/tree" element={<ParseTree />} />
            <Route path="/parsing-tables" element={<ParsingTables />} />
            <Route path="/history" element={<History />} />
            <Route path="/history/:id" element={<HistoryDetails />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/documentation" element={<Documentation />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ParsingProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/*" element={<ProtectedLayout />} />
          </Routes>
        </BrowserRouter>
      </ParsingProvider>
    </AuthProvider>
  );
}
