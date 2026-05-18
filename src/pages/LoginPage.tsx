import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Eye, EyeOff, LogIn, Phone } from 'lucide-react';

const TEST_CREDENTIALS = [
  { role: 'Администратор', email: 'admin@crmpro.ru', password: 'admin123' },
  { role: 'Менеджер', email: 'manager1@crmpro.ru', password: 'manager123' },
  { role: 'Оператор', email: 'operator@crmpro.ru', password: 'operator123' },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const ok = login(email, password);
    setLoading(false);
    if (ok) {
      navigate('/dashboard');
    } else {
      setError('Неверный email или пароль');
    }
  };

  const handleQuickLogin = (cred: { email: string; password: string }) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 p-12 border-r border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 bg-white rounded flex items-center justify-center">
            <span className="text-slate-950 font-bold text-xs">CR</span>
          </div>
          <span className="text-white font-semibold tracking-wide">CRM Pro</span>
        </div>

        <div>
          <h1 className="text-3xl font-semibold text-white leading-tight mb-4">
            Система управления<br />клиентами и звонками
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            Полный контроль продаж, автоматическая запись и ИИ-анализ каждого разговора,
            управление задачами и детальная аналитика по менеджерам.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-10">
            {[
              { value: '10 000+', label: 'Звонков в сутки' },
              { value: '98%', label: 'Точность анализа' },
              { value: '3x', label: 'Рост конверсии' },
            ].map((stat) => (
              <div key={stat.label} className="border border-slate-800 rounded p-3">
                <div className="text-white font-bold text-lg">{stat.value}</div>
                <div className="text-slate-500 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {[
              'Запись и транскрибация звонков',
              'ИИ-анализ и оценка разговоров',
              'Управление контактами и сделками',
              'Интеграция с MCN Telecom, Телфин',
            ].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <Phone className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-700 text-xs">
          CRM Pro v1.0 — Демо-версия
        </p>
      </div>

      {/* Right panel: form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="h-7 w-7 bg-white rounded flex items-center justify-center">
              <span className="text-slate-950 font-bold text-xs">CR</span>
            </div>
            <span className="text-white font-semibold tracking-wide">CRM Pro</span>
          </div>

          <h2 className="text-white text-xl font-semibold mb-1">Вход в систему</h2>
          <p className="text-slate-400 text-sm mb-6">Введите данные для авторизации</p>

          {/* Quick login */}
          <div className="mb-6">
            <p className="text-xs text-slate-600 uppercase tracking-widest mb-2">Быстрый вход</p>
            <div className="space-y-1.5">
              {TEST_CREDENTIALS.map((cred) => (
                <button
                  key={cred.email}
                  onClick={() => handleQuickLogin(cred)}
                  className="w-full flex items-center justify-between px-3 py-2 border border-slate-800 rounded text-xs text-slate-300 hover:border-slate-600 hover:text-white transition-colors bg-slate-900"
                >
                  <span className="font-medium">{cred.role}</span>
                  <span className="text-slate-600">{cred.email}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-xs text-slate-600">или введите вручную</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.ru"
                required
                className="w-full px-3 py-2.5 text-sm bg-slate-900 border border-slate-700 rounded text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3 py-2.5 pr-10 text-sm bg-slate-900 border border-slate-700 rounded text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-950 border border-red-900 rounded px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-white text-slate-950 font-semibold text-sm py-2.5 rounded hover:bg-slate-100 transition-colors disabled:opacity-50 mt-2"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-6 text-xs text-slate-700 space-y-1">
            <p className="font-medium">Тестовые учётные записи:</p>
            {TEST_CREDENTIALS.map((c) => (
              <p key={c.email}>
                <span className="text-slate-500">{c.role}:</span>{' '}
                <span className="text-slate-600">{c.email} / {c.password}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
