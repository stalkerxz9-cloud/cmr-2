import { useState } from 'react';
import { User, Phone, Bot, Bell, Shield, Save, Check, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/Input';
import { getRoleLabel } from '../utils/formatters';

const SECTIONS = [
  { id: 'profile', label: 'Профиль', icon: User },
  { id: 'telephony', label: 'Телефония', icon: Phone },
  { id: 'ai', label: 'ИИ-анализ', icon: Bot },
  { id: 'notifications', label: 'Уведомления', icon: Bell },
  { id: 'security', label: 'Безопасность', icon: Shield },
];

interface NotifItem {
  label: string;
  desc: string;
  enabled: boolean;
}

function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        enabled ? 'bg-slate-900' : 'bg-slate-200'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const { currentUser } = useStore();
  const [activeSection, setActiveSection] = useState('profile');
  const [saved, setSaved] = useState(false);

  const [telephony, setTelephony] = useState({
    provider: 'mcn',
    apiKey: 'mcn-mock-api-key-xxxx',
    webhookUrl: 'https://crmpro.ru/webhook/phone/mcn',
    recordCalls: true,
    mockMode: true,
  });

  const [aiSettings, setAiSettings] = useState({
    model: 'yandex-gpt',
    autoAnalyze: true,
    language: 'ru',
    minDuration: 30,
    prompt: 'Ты — эксперт по анализу звонков менеджеров по продажам. Оцени качество разговора по шкале 0-100...',
  });

  const [testResult, setTestResult] = useState<'idle' | 'success' | 'error'>('idle');

  const [notifItems, setNotifItems] = useState<NotifItem[]>([
    { label: 'Входящий звонок', desc: 'Уведомление при новом входящем звонке', enabled: true },
    { label: 'Завершение звонка', desc: 'Уведомление когда звонок завершён', enabled: true },
    { label: 'ИИ-анализ готов', desc: 'Когда анализ звонка завершён', enabled: true },
    { label: 'Пропущенный звонок', desc: 'Уведомление о пропущенных звонках', enabled: true },
    { label: 'Просроченные задачи', desc: 'Напоминания о задачах с истёкшим сроком', enabled: false },
    { label: 'Email-отчёт', desc: 'Ежедневный отчёт на email', enabled: false },
  ]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestConnection = () => {
    setTestResult('idle');
    setTimeout(() => setTestResult(telephony.mockMode ? 'success' : 'error'), 1500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Настройки</h1>
        <p className="text-sm text-slate-500 mt-0.5">Конфигурация системы</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar nav */}
        <div className="w-48 flex-shrink-0">
          <nav className="space-y-0.5">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-medium uppercase tracking-wide transition-colors ${
                  activeSection === id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4">
          {/* Profile */}
          {activeSection === 'profile' && (
            <Card>
              <CardHeader title="Профиль пользователя" />
              <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-100">
                <div className="h-14 w-14 rounded bg-slate-200 flex items-center justify-center text-slate-700 text-lg font-bold">
                  {currentUser?.fullName.split(' ').map((n) => n[0]).join('') ?? 'U'}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{currentUser?.fullName}</p>
                  <p className="text-sm text-slate-500">{currentUser?.email}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{getRoleLabel(currentUser?.role ?? '')}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Полное имя"
                  defaultValue={currentUser?.fullName}
                  placeholder="Иван Иванов"
                />
                <Input
                  label="Email"
                  type="email"
                  defaultValue={currentUser?.email}
                  placeholder="you@company.ru"
                />
                <Input
                  label="Телефон"
                  defaultValue={currentUser?.phone}
                  placeholder="+7 (495) 000-00-00"
                />
                <Select
                  label="Роль"
                  value={currentUser?.role ?? 'manager'}
                  disabled
                  options={[
                    { value: 'admin', label: 'Администратор' },
                    { value: 'manager', label: 'Менеджер' },
                    { value: 'operator', label: 'Оператор' },
                  ]}
                />
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                <Button icon={saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />} onClick={handleSave}>
                  {saved ? 'Сохранено' : 'Сохранить'}
                </Button>
              </div>
            </Card>
          )}

          {/* Telephony */}
          {activeSection === 'telephony' && (
            <>
              <Card>
                <CardHeader title="Настройки телефонии" />

                {telephony.mockMode && (
                  <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded flex items-start gap-2">
                    <Bell className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-800">Режим симуляции включён</p>
                      <p className="text-xs text-amber-700 mt-0.5">
                        Все звонки симулируются без реального подключения к провайдеру.
                        Отключите для использования с реальным MCN Telecom или Телфин.
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <Select
                    label="Провайдер"
                    value={telephony.provider}
                    onChange={(e) => setTelephony({ ...telephony, provider: e.target.value })}
                    options={[
                      { value: 'mcn', label: 'MCN Telecom' },
                      { value: 'telfin', label: 'Телфин' },
                      { value: 'mango', label: 'Mango Office' },
                      { value: 'other', label: 'Другой' },
                    ]}
                  />
                  <Input
                    label="API ключ"
                    value={telephony.apiKey}
                    onChange={(e) => setTelephony({ ...telephony, apiKey: e.target.value })}
                    placeholder="your-api-key"
                  />
                  <Input
                    label="Webhook URL"
                    value={telephony.webhookUrl}
                    onChange={(e) => setTelephony({ ...telephony, webhookUrl: e.target.value })}
                    hint="Укажите этот URL в личном кабинете провайдера"
                    placeholder="https://your-domain.ru/webhook/phone"
                  />

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between py-2 border-b border-slate-100">
                      <div>
                        <p className="text-sm font-medium text-slate-900">Запись звонков</p>
                        <p className="text-xs text-slate-500">Автоматически записывать все звонки</p>
                      </div>
                      <ToggleSwitch
                        enabled={telephony.recordCalls}
                        onChange={() => setTelephony({ ...telephony, recordCalls: !telephony.recordCalls })}
                      />
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900">Режим симуляции</p>
                        <p className="text-xs text-slate-500">Использовать мок-данные без реального API</p>
                      </div>
                      <ToggleSwitch
                        enabled={telephony.mockMode}
                        onChange={() => setTelephony({ ...telephony, mockMode: !telephony.mockMode })}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    {testResult === 'success' && (
                      <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                        <Check className="h-4 w-4" />Соединение установлено
                      </span>
                    )}
                    {testResult === 'error' && (
                      <span className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
                        <X className="h-4 w-4" />Ошибка соединения
                      </span>
                    )}
                    <Button variant="outline" size="sm" onClick={handleTestConnection}>
                      Проверить соединение
                    </Button>
                    <Button icon={<Save className="h-4 w-4" />} size="sm" onClick={handleSave}>
                      {saved ? 'Сохранено' : 'Сохранить'}
                    </Button>
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader title="Webhook endpoints" />
                <div className="bg-slate-950 rounded p-4 font-mono text-xs text-slate-300 space-y-2">
                  <p className="text-slate-500"># Webhook endpoints:</p>
                  {[
                    ['POST', '/webhook/phone/mcn', 'Все события звонков'],
                    ['POST', '/webhook/phone/mcn/recording', 'Запись готова'],
                  ].map(([method, path, desc]) => (
                    <p key={path}>
                      <span className="text-emerald-400">{method}</span>{' '}
                      <span className="text-white">{telephony.webhookUrl.replace('/webhook/phone/mcn', '')}{path}</span>{' '}
                      <span className="text-slate-500"># {desc}</span>
                    </p>
                  ))}
                </div>
              </Card>
            </>
          )}

          {/* AI Settings */}
          {activeSection === 'ai' && (
            <Card>
              <CardHeader title="Настройки ИИ-анализа" />
              <div className="space-y-4">
                <Select
                  label="Модель ИИ"
                  value={aiSettings.model}
                  onChange={(e) => setAiSettings({ ...aiSettings, model: e.target.value })}
                  options={[
                    { value: 'yandex-gpt', label: 'YandexGPT' },
                    { value: 'gpt-4', label: 'OpenAI GPT-4' },
                    { value: 'claude', label: 'Anthropic Claude' },
                    { value: 'gigachat', label: 'GigaChat' },
                  ]}
                />
                <Select
                  label="Язык транскрипции"
                  value={aiSettings.language}
                  onChange={(e) => setAiSettings({ ...aiSettings, language: e.target.value })}
                  options={[
                    { value: 'ru', label: 'Русский' },
                    { value: 'en', label: 'English' },
                    { value: 'auto', label: 'Автоопределение' },
                  ]}
                />
                <Input
                  label="Минимальная длительность для анализа (сек)"
                  type="number"
                  value={aiSettings.minDuration}
                  onChange={(e) => setAiSettings({ ...aiSettings, minDuration: Number(e.target.value) })}
                  hint="Звонки короче указанного значения не будут анализироваться"
                />

                <div className="flex items-center justify-between py-2 border-t border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Автоматический анализ</p>
                    <p className="text-xs text-slate-500">Анализировать каждый звонок после завершения</p>
                  </div>
                  <ToggleSwitch
                    enabled={aiSettings.autoAnalyze}
                    onChange={() => setAiSettings({ ...aiSettings, autoAnalyze: !aiSettings.autoAnalyze })}
                  />
                </div>

                <Textarea
                  label="Системный промпт"
                  value={aiSettings.prompt}
                  onChange={(e) => setAiSettings({ ...aiSettings, prompt: e.target.value })}
                  rows={4}
                  hint="Инструкция для ИИ при анализе звонков"
                />

                <div className="flex justify-end pt-2">
                  <Button icon={<Save className="h-4 w-4" />} onClick={handleSave}>
                    {saved ? 'Сохранено' : 'Сохранить'}
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Notifications */}
          {activeSection === 'notifications' && (
            <Card>
              <CardHeader title="Настройки уведомлений" />
              <div className="space-y-0 divide-y divide-slate-100">
                {notifItems.map((item, idx) => (
                  <div key={item.label} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.desc}</p>
                    </div>
                    <ToggleSwitch
                      enabled={item.enabled}
                      onChange={() => {
                        const next = [...notifItems];
                        next[idx] = { ...item, enabled: !item.enabled };
                        setNotifItems(next);
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                <Button icon={<Save className="h-4 w-4" />} onClick={handleSave}>
                  {saved ? 'Сохранено' : 'Сохранить'}
                </Button>
              </div>
            </Card>
          )}

          {/* Security */}
          {activeSection === 'security' && (
            <Card>
              <CardHeader title="Безопасность" />
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded p-4">
                  <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-3">
                    Политика безопасности
                  </p>
                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>Записи звонков хранятся в зашифрованном виде (AES-256)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>Доступ к данным ограничен по ролям (RBAC)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>Все API-запросы авторизованы через JWT-токены</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>Аудит-лог всех действий пользователей</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Input
                    label="Текущий пароль"
                    type="password"
                    placeholder="••••••••"
                  />
                  <Input
                    label="Новый пароль"
                    type="password"
                    placeholder="••••••••"
                  />
                  <Input
                    label="Подтверждение пароля"
                    type="password"
                    placeholder="••••••••"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button variant="danger" icon={<Save className="h-4 w-4" />} onClick={handleSave}>
                    Изменить пароль
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
