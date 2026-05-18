import {
  Users, Phone, TrendingUp, Clock, PhoneIncoming,
  PhoneMissed, Bot, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
  MOCK_CALLS_BY_DAY,
  MOCK_MANAGER_STATS,
  MOCK_DASHBOARD_STATS,
} from '../data/mockData';
import { formatDuration, getScoreBg, formatRelativeTime, getInitials } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

const sentimentData = [
  { name: 'Позитивные', value: 52, color: '#10b981' },
  { name: 'Нейтральные', value: 33, color: '#f59e0b' },
  { name: 'Негативные', value: 15, color: '#ef4444' },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { calls, contacts, simulateIncomingCall, currentUser } = useStore();

  const todayCalls = calls.filter((c) => {
    const d = new Date(c.startedAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  const completedCalls = calls.filter((c) => c.status === 'completed');
  const missedCalls = calls.filter((c) => c.status === 'missed');
  const analyzedCalls = calls.filter((c) => c.analysisStatus === 'completed' && c.analysis);
  const avgScore =
    analyzedCalls.length > 0
      ? Math.round(analyzedCalls.reduce((s, c) => s + (c.analysis?.score ?? 0), 0) / analyzedCalls.length)
      : 0;

  const stats = [
    {
      label: 'Контактов в базе',
      value: contacts.length,
      icon: Users,
      change: '+12%',
      positive: true,
      onClick: () => navigate('/contacts'),
    },
    {
      label: 'Звонков сегодня',
      value: todayCalls.length || MOCK_DASHBOARD_STATS.callsToday,
      icon: Phone,
      change: '+8%',
      positive: true,
      onClick: () => navigate('/calls'),
    },
    {
      label: 'Конверсия',
      value: `${MOCK_DASHBOARD_STATS.conversionRate}%`,
      icon: TrendingUp,
      change: '+5%',
      positive: true,
      onClick: () => navigate('/analytics'),
    },
    {
      label: 'Ср. длина звонка',
      value: formatDuration(MOCK_DASHBOARD_STATS.avgCallDuration),
      icon: Clock,
      change: '-2%',
      positive: false,
      onClick: () => navigate('/analytics'),
    },
  ];

  const callStats = [
    { label: 'Завершено', value: completedCalls.length, icon: Phone },
    { label: 'Пропущено', value: missedCalls.length, icon: PhoneMissed },
    { label: 'Проанализировано ИИ', value: analyzedCalls.length, icon: Bot },
    { label: 'Ср. оценка ИИ', value: `${avgScore}%`, icon: TrendingUp },
  ];

  const recentCalls = [...calls].slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            Добро пожаловать, {currentUser?.fullName.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Сводка за сегодня — система работает в демо-режиме
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<PhoneIncoming className="h-4 w-4" />}
          onClick={simulateIncomingCall}
        >
          Симулировать звонок
        </Button>
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} hover onClick={stat.onClick} className="cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-slate-100 rounded border border-slate-200">
                <stat.icon className="h-4 w-4 text-slate-600" />
              </div>
              <span
                className={`flex items-center gap-0.5 text-xs font-medium ${
                  stat.positive ? 'text-emerald-600' : 'text-red-500'
                }`}
              >
                {stat.positive ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {stat.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
            <div className="text-xs text-slate-500 mt-0.5 uppercase tracking-wide">{stat.label}</div>
          </Card>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {callStats.map((s) => (
          <div
            key={s.label}
            className="bg-white border border-slate-200 rounded px-4 py-3 flex items-center gap-3"
          >
            <div className="p-1.5 bg-slate-100 border border-slate-200 rounded">
              <s.icon className="h-3.5 w-3.5 text-slate-600" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900">{s.value}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calls by day */}
        <Card className="lg:col-span-2" padding={false}>
          <div className="px-5 pt-5 pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
                Динамика звонков
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Последние 7 дней</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-900" />Входящие
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-400" />Исходящие
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400" />Пропущенные
              </div>
            </div>
          </div>
          <div className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MOCK_CALLS_BY_DAY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="incoming" name="Входящие" stroke="#0f172a" fill="#f1f5f9" strokeWidth={1.5} />
                <Area type="monotone" dataKey="outgoing" name="Исходящие" stroke="#94a3b8" fill="#f8fafc" strokeWidth={1.5} />
                <Area type="monotone" dataKey="missed" name="Пропущенные" stroke="#ef4444" fill="#fef2f2" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Sentiment */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-1">
            Тональность звонков
          </h3>
          <p className="text-xs text-slate-500 mb-4">По данным ИИ-анализа</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie
                data={sentimentData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={65}
                paddingAngle={3}
                dataKey="value"
              >
                {sentimentData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}%`, '']} contentStyle={{ fontSize: 12, borderRadius: 4 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2">
            {sentimentData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-slate-600">{s.name}</span>
                </div>
                <span className="font-semibold text-slate-900">{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent calls */}
        <Card padding={false}>
          <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
              Последние звонки
            </h3>
            <Button variant="ghost" size="xs" onClick={() => navigate('/calls')}>
              Все звонки
            </Button>
          </div>
          <div className="divide-y divide-slate-100">
            {recentCalls.map((call) => (
              <div key={call.id} className="flex items-center gap-3 px-5 py-3">
                <div className="p-1.5 bg-slate-100 rounded border border-slate-200">
                  {call.type === 'incoming' ? (
                    <PhoneIncoming className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Phone className="h-3.5 w-3.5 text-slate-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900 truncate">
                    {call.contact
                      ? `${call.contact.firstName} ${call.contact.lastName}`
                      : call.phoneNumber}
                  </p>
                  <p className="text-xs text-slate-500">{formatRelativeTime(call.startedAt)}</p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={
                      call.status === 'completed'
                        ? 'success'
                        : call.status === 'missed'
                        ? 'danger'
                        : call.status === 'active'
                        ? 'info'
                        : 'default'
                    }
                  >
                    {call.status === 'completed'
                      ? 'Завершён'
                      : call.status === 'missed'
                      ? 'Пропущен'
                      : call.status === 'active'
                      ? 'Активный'
                      : call.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Manager stats */}
        <Card padding={false}>
          <div className="px-5 pt-5 pb-3 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
              Статистика менеджеров
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {MOCK_MANAGER_STATS.map((mgr) => (
              <div key={mgr.userId} className="flex items-center gap-3 px-5 py-3">
                <div className="h-7 w-7 bg-slate-200 rounded flex items-center justify-center text-slate-700 text-xs font-semibold flex-shrink-0">
                  {getInitials(mgr.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900 truncate">{mgr.name}</p>
                  <p className="text-xs text-slate-500">{mgr.totalCalls} звонков</p>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-semibold px-2 py-0.5 rounded border ${getScoreBg(mgr.avgScore)}`}>
                    {mgr.avgScore}%
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{mgr.conversionRate}% конв.</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
