import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ContactsPage } from './pages/ContactsPage';
import { CallsPage } from './pages/CallsPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { useStore } from './store/useStore';
import { Phone, PhoneOff } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function ActiveCallBar() {
  const { activeCallId, calls, setActiveCall, updateCall } = useStore();
  const activeCall = calls.find(
    (c) => c.id === activeCallId && c.status === 'active'
  );

  if (!activeCall) return null;

  const handleEnd = () => {
    updateCall(activeCall.id, {
      status: activeCall.type === 'incoming' ? 'missed' : 'completed',
      endedAt: new Date().toISOString(),
      duration: Math.floor((Date.now() - new Date(activeCall.startedAt).getTime()) / 1000),
    });
    setActiveCall(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 bg-white border border-slate-200 rounded-lg shadow-lg p-4 w-72 animate-slide-in">
      <div className="flex items-center gap-3 mb-3">
        <div className="h-8 w-8 bg-slate-100 border border-slate-200 rounded flex items-center justify-center flex-shrink-0">
          <Phone className="h-4 w-4 text-slate-700" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            {activeCall.type === 'incoming' ? 'Входящий звонок' : 'Исходящий звонок'}
          </p>
          <p className="text-sm font-bold text-slate-900 truncate">
            {activeCall.contact
              ? `${activeCall.contact.firstName} ${activeCall.contact.lastName}`
              : 'Неизвестный'}
          </p>
          <p className="text-xs text-slate-500">{activeCall.phoneNumber}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleEnd}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded transition-colors"
        >
          <PhoneOff className="h-3.5 w-3.5" />
          Завершить
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const { isAuthenticated, addNotification } = useStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      addNotification({
        type: 'info',
        title: 'Система запущена',
        message: 'CRM Pro работает в демо-режиме. Используйте кнопку входящего звонка для тестирования.',
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="calls" element={<CallsPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </Routes>

      {isAuthenticated && <ActiveCallBar />}

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0f172a',
            color: '#f1f5f9',
            borderRadius: '6px',
            fontSize: '13px',
            border: '1px solid #1e293b',
          },
        }}
      />
    </BrowserRouter>
  );
}
