import { useState, useRef, useEffect } from 'react';
import { Bell, Search, X, PhoneIncoming, CheckCircle, Bot } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../utils/cn';
import { formatRelativeTime } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';

function getNotifIcon(type: string) {
  if (type === 'incoming_call') return <PhoneIncoming className="h-4 w-4 text-emerald-600 flex-shrink-0" />;
  if (type === 'call_ended') return <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />;
  if (type === 'analysis_complete') return <Bot className="h-4 w-4 text-slate-600 flex-shrink-0" />;
  return <Bell className="h-4 w-4 text-slate-400 flex-shrink-0" />;
}

export function TopBar() {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const { notifications, unreadCount, markNotificationRead, clearNotifications, searchQuery, setSearchQuery } = useStore();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Поиск..."
          className="w-full pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400 focus:bg-white focus:border-slate-400 transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 ml-4" ref={dropdownRef}>
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              'relative p-2 rounded transition-colors',
              showNotifications
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            )}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-600 rounded-full" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-1 w-80 bg-white border border-slate-200 rounded-lg shadow-lg z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                  Уведомления
                  {unreadCount > 0 && (
                    <span className="ml-2 bg-red-600 text-white text-xs rounded px-1.5 py-0.5">
                      {unreadCount}
                    </span>
                  )}
                </span>
                {notifications.length > 0 && (
                  <button
                    onClick={clearNotifications}
                    className="text-xs text-slate-500 hover:text-slate-900 transition-colors"
                  >
                    Очистить
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                    <Bell className="h-6 w-6 mb-2" />
                    <p className="text-xs">Нет уведомлений</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.type === 'incoming_call' || n.type === 'call_ended' || n.type === 'analysis_complete') {
                          navigate('/calls');
                          setShowNotifications(false);
                        }
                      }}
                      className={cn(
                        'flex gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors',
                        !n.read && 'bg-slate-50'
                      )}
                    >
                      {getNotifIcon(n.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-900 truncate">{n.title}</p>
                        <p className="text-xs text-slate-500 truncate">{n.message}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{formatRelativeTime(n.timestamp)}</p>
                      </div>
                      {!n.read && (
                        <span className="h-2 w-2 bg-slate-900 rounded-full flex-shrink-0 mt-1" />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
