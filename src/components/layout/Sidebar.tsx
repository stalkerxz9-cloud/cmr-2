import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Phone,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Activity,
  PhoneCall,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../utils/cn';
import { getInitials, getRoleLabel } from '../../utils/formatters';

const navItems = [
  { to: '/dashboard', label: 'Дашборд', icon: LayoutDashboard },
  { to: '/contacts', label: 'Контакты', icon: Users },
  { to: '/calls', label: 'Звонки', icon: Phone },
  { to: '/activities', label: 'Активности', icon: Activity },
  { to: '/analytics', label: 'Аналитика', icon: BarChart3 },
  { to: '/settings', label: 'Настройки', icon: Settings },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, currentUser, logout, unreadCount, simulateIncomingCall } = useStore();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-slate-950 border-r border-slate-800 flex flex-col transition-all duration-300 z-40',
        sidebarCollapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center h-14 px-4 border-b border-slate-800 flex-shrink-0',
        sidebarCollapsed ? 'justify-center' : 'justify-between'
      )}>
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 bg-white rounded flex items-center justify-center flex-shrink-0">
              <span className="text-slate-950 font-bold text-xs">CR</span>
            </div>
            <span className="text-white font-semibold text-sm tracking-wide">CRM Pro</span>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="h-7 w-7 bg-white rounded flex items-center justify-center">
            <span className="text-slate-950 font-bold text-xs">CR</span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            'text-slate-500 hover:text-white hover:bg-slate-800 rounded p-1 transition-colors',
            sidebarCollapsed && 'hidden'
          )}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto px-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded text-xs font-medium tracking-wide uppercase transition-all duration-150',
                isActive
                  ? 'bg-white text-slate-950'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
            title={sidebarCollapsed ? label : undefined}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>{label}</span>}
            {!sidebarCollapsed && to === '/calls' && unreadCount > 0 && (
              <span className="ml-auto bg-red-600 text-white text-xs rounded px-1.5 py-0.5 min-w-5 text-center">
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Demo controls */}
      {!sidebarCollapsed && (
        <div className="px-2 py-3 border-t border-slate-800 space-y-1">
          <p className="text-xs text-slate-600 px-3 uppercase tracking-widest font-semibold mb-2">
            Демо-режим
          </p>
          <button
            onClick={simulateIncomingCall}
            className="w-full flex items-center gap-2 px-3 py-2 rounded text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors uppercase tracking-wide"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Входящий звонок</span>
          </button>
        </div>
      )}

      {/* Toggle collapsed */}
      {sidebarCollapsed && (
        <div className="px-2 py-3 border-t border-slate-800">
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 rounded text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* User Profile */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-3 border-t border-slate-800 flex-shrink-0',
        sidebarCollapsed && 'justify-center px-2'
      )}>
        <div className="h-7 w-7 rounded bg-slate-700 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
          {currentUser ? getInitials(currentUser.fullName) : 'U'}
        </div>
        {!sidebarCollapsed && (
          <>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{currentUser?.fullName}</p>
              <p className="text-slate-500 text-xs truncate">{getRoleLabel(currentUser?.role ?? '')}</p>
            </div>
            <button
              onClick={logout}
              className="text-slate-500 hover:text-red-400 p-1 rounded transition-colors"
              title="Выйти"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
