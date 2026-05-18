import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { MOCK_CALLS_BY_DAY, MOCK_MANAGER_STATS } from '../data/mockData';
import { formatDuration, getScoreBg, getInitials } from '../utils/formatters';
import { TrendingUp, Phone, Clock, Bot, ArrowUpRight } from 'lucide-react';

const sentimentData = [
  { name: 'Позитивные', value: 52, color: '#10b981' },
  { name: 'Нейтральные', value: 33, color: '#f59e0b' },
  { name: 'Негативные', value: 15, color: '#ef4444' },
];

const conversionData = [
  { week: 'Нед 1', conversion: 58, calls: 34 },
  { week: 'Нед 2', conversion: 62, calls: 41 },
  { week: 'Нед 3', conversion: 55, calls: 38 },
  { week: 'Нед 4', conversion: 71, calls: 52 },
  { week: 'Нед 5', conversion: 67, calls: 47 },
  { week: 'Нед 6', conversion: 74, calls: 55 },
];

const durationData = [
  { range: '< 1 мин', count: 8 },
  { range: '1-3 мин', count: 22 },
  { range: '3-7 мин', count: 35 },
  { range: '7-15 мин', count: 18 },
  { range: '> 15 мин', count: 7 },
];

const topWords = [
  { word: 'цена', count: 87 },
  { word: 'интеграция', count: 72 },
  { word: 'демо', count: 65 },
  { word: 'скидка', count: 58 },
  { word: 'договор', count: 51 },
  { word: 'срок', count: 48 },
  { word: 'бюджет', count: 44 },
  { word: 'функционал', count: 39 },
  { word: 'техподдержка', count: 35 },
  { word: 'безопасность', count: 31 },
  { word: 'облако', count: 28 },
  { word: 'API', count: 24 },
];

export function AnalyticsPage() {
  const { calls } = useStore();

  const completedCalls = calls.filter((c) => c.status === 'completed');
  const analyzedCalls = calls.filter((c) => c.analysisStatus === 'completed' && c.analysis);
  const avgScore =
    analyzedCalls.length > 0
      ? Math.round(analyzedCalls.reduce((s, c) => s + (c.analysis?.score ?? 0), 0) / analyzedCalls.length)
      : 0;
  const avgDuration =
    completedCalls.length > 0
      ? Math.round(completedCalls.reduce((s, c) => s + c.duration, 0) / completedCalls.length)
      : 0;

  const summaryStats = [
    { label: 'Всего звонков', value: calls.length, icon: Phone, change: '+14%' },
    { label: 'Конверсия', value: '67%', icon: TrendingUp, change: '+7%' },
    { label: 'Ср. оценка ИИ', value: `${avgScore}%`, icon: Bot, change: '+3%' },
    { label: 'Ср. длительность', value: formatDuration(avgDuration || 292), icon: Clock, change: '-1%' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Аналитика</h1>
        <p className="text-sm text-slate-500 mt-0.5">Сводная статистика по звонкам и менеджерам</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((s) => (
          <Card key={s.label}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-slate-100 border border-slate-200 rounded">
                <s.icon className="h-4 w-4 text-slate-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600">
                <ArrowUpRight className="h-3 w-3" />
                {s.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5 uppercase tracking-wide">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="px-5 pt-5 pb-2">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">Динамика звонков</h3>
            <p className="text-xs text-slate-500">Последние 7 дней</p>
          </div>
          <div className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MOCK_CALLS_BY_DAY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="incoming" name="Входящие" fill="#0f172a" radius={[2, 2, 0, 0]} />
                <Bar dataKey="outgoing" name="Исходящие" fill="#94a3b8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="missed" name="Пропущенные" fill="#ef4444" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding={false}>
          <div className="px-5 pt-5 pb-2">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">Конверсия по неделям</h3>
            <p className="text-xs text-slate-500">% успешных звонков</p>
          </div>
          <div className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={conversionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[40, 80]} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 4, border: '1px solid #e2e8f0' }}
                  formatter={(v) => [`${v}%`, 'Конверсия']}
                />
                <Line type="monotone" dataKey="conversion" stroke="#0f172a" strokeWidth={2} dot={{ fill: '#0f172a', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card padding={false}>
          <div className="px-5 pt-5 pb-2">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">Длительность звонков</h3>
            <p className="text-xs text-slate-500">Распределение</p>
          </div>
          <div className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={durationData} layout="vertical" margin={{ top: 5, right: 15, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis dataKey="range" type="category" tick={{ fontSize: 10, fill: '#94a3b8' }} width={55} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="count" name="Звонков" fill="#0f172a" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-1">Тональность</h3>
          <p className="text-xs text-slate-500 mb-3">По результатам ИИ-анализа</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={sentimentData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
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

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">Ключевые слова</h3>
          <div className="flex flex-wrap gap-1.5">
            {topWords.map((w) => (
              <span
                key={w.word}
                className="inline-flex items-center gap-1 px-2 py-1 border border-slate-200 rounded text-xs text-slate-700 bg-slate-50"
                style={{ fontSize: `${Math.max(10, Math.min(14, 10 + (w.count / 87) * 4))}px` }}
              >
                {w.word}
                <span className="text-slate-400">{w.count}</span>
              </span>
            ))}
          </div>
        </Card>
      </div>

      {/* Managers table */}
      <Card padding={false}>
        <div className="px-5 pt-5 pb-3 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">Статистика менеджеров</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Менеджер</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Звонков</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ср. оценка</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Конверсия</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ср. длительность</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Позитивных</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_MANAGER_STATS.map((mgr) => (
                <tr key={mgr.userId} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 bg-slate-200 rounded flex items-center justify-center text-slate-700 text-xs font-semibold">
                        {getInitials(mgr.name)}
                      </div>
                      <span className="font-medium text-slate-900">{mgr.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700">{mgr.totalCalls}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getScoreBg(mgr.avgScore)}`}>
                      {mgr.avgScore}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700">{mgr.conversionRate}%</td>
                  <td className="px-4 py-3 text-right text-slate-700">{formatDuration(mgr.avgDuration)}</td>
                  <td className="px-5 py-3 text-right text-slate-700">{mgr.positiveCalls}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
