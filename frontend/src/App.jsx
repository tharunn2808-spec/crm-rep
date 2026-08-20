import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import LeadSimulatorModal from './components/common/LeadSimulatorModal';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import MarketingVision from './pages/MarketingVision';
import LeadPipeline from './pages/LeadPipeline';
import OrderPipeline from './pages/OrderPipeline';
import FlowConfig from './pages/FlowConfig';
import ReportsPage from './pages/ReportsPage';
import Settings from './pages/Settings';

const ProtectedLayout = ({ children, simulatorOpen, setSimulatorOpen }) => {
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
        Initializing OmniLead CRM...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenSimulator={() => setSimulatorOpen(true)} />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Lead Simulator Modal */}
      <LeadSimulatorModal
        isOpen={simulatorOpen}
        onClose={() => setSimulatorOpen(false)}
        onLeadCreated={() => {
          // Trigger refresh if needed
        }}
      />
    </div>
  );
};

function App() {
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <ExecutiveDashboard />
          </ProtectedLayout>
        }
      />
      <Route
        path="/marketing-vision"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <MarketingVision />
          </ProtectedLayout>
        }
      />
      <Route
        path="/leads"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <LeadPipeline onOpenSimulator={() => setSimulatorOpen(true)} />
          </ProtectedLayout>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <OrderPipeline />
          </ProtectedLayout>
        }
      />
      <Route
        path="/flow-config"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <FlowConfig />
          </ProtectedLayout>
        }
      />
      <Route
        path="/reports/:reportType"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <ReportsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/reports"
        element={<Navigate to="/reports/orders" replace />}
      />
      <Route
        path="/settings"
        element={
          <ProtectedLayout simulatorOpen={simulatorOpen} setSimulatorOpen={setSimulatorOpen}>
            <Settings onOpenSimulator={() => setSimulatorOpen(true)} />
          </ProtectedLayout>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
