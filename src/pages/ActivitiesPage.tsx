import { useState, useMemo } from 'react';
import { Plus, Check, Trash2, Clock, AlertCircle, Phone, Users, FileText, Calendar } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input, Select, Textarea } from '../components/ui/Input';
import { formatRelativeTime, formatDateTime } from '../utils/formatters';
import type { ActivityType, TaskPriority } from '../types';

const EMPTY_FORM = {
  type: 'task' as ActivityType,
  description: '',
  dueDate: '',
  priority: 'medium' as TaskPriority,
  contactId: '',
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  task: <FileText className="h-4 w-4" />,
  call: <Phone className="h-4 w-4" />,
  meeting: <Users className="h-4 w-4" />,
  note: <FileText className="h-4 w-4" />,
};

const PRIORITY_CLASSES: Record<string, string> = {
  high: 'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-slate-50 text-slate-700 border-slate-200',
};

const PRIORITY_LABELS: Record<string, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

type FilterType = 'all' | 'task' | 'call' | 'meeting' | 'note';
type FilterDone = 'all' | 'pending' | 'done';

export function ActivitiesPage() {
  const { activities, contacts, addActivity, updateActivity, deleteActivity, currentUser } = useStore();
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterDone, setFilterDone] = useState<FilterDone>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const overdueCount = useMemo(() =>
    activities.filter(
      (a) => !a.completed && a.dueDate && new Date(a.dueDate) < new Date()
    ).length,
    [activities]
  );

  const filtered = useMemo(() => {
    return activities.filter((a) => {
      const matchType = filterType === 'all' || a.type === filterType;
      const matchDone =
        filterDone === 'all' ||
        (filterDone === 'pending' && !a.completed) ||
        (filterDone === 'done' && a.completed);
      return matchType && matchDone;
    });
  }, [activities, filterType, filterDone]);

  const handleSave = () => {
    if (!form.description.trim()) return;
    addActivity({
      type: form.type,
      description: form.description.trim(),
      dueDate: form.dueDate || undefined,
      priority: form.priority,
      contactId: form.contactId,
      userId: currentUser?.id ?? 'u1',
      completed: false,
    });
    setShowModal(false);
    setForm(EMPTY_FORM);
  };

  const typeStats: { type: ActivityType; label: string }[] = [
    { type: 'task', label: 'Задачи' },
    { type: 'call', label: 'Звонки' },
    { type: 'meeting', label: 'Встречи' },
    { type: 'note', label: 'Заметки' },
  ];

  const typeFilterButtons: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'task', label: 'Задачи' },
    { value: 'call', label: 'Звонки' },
    { value: 'meeting', label: 'Встречи' },
    { value: 'note', label: 'Заметки' },
  ];

  const doneFilterButtons: { value: FilterDone; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'pending', label: 'Активные' },
    { value: 'done', label: 'Выполненные' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Активности</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <p className="text-sm text-slate-500">
              {activities.filter((a) => !a.completed).length} активных задач
            </p>
            {overdueCount > 0 && (
              <Badge variant="danger">
                <AlertCircle className="h-3 w-3 mr-1" />
                {overdueCount} просрочено
              </Badge>
            )}
          </div>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setShowModal(true)}>
          Добавить
        </Button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3">
        {typeStats.map((s) => (
          <div key={s.type} className="bg-white border border-slate-200 rounded p-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-slate-500">{TYPE_ICONS[s.type]}</span>
              <span className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</span>
            </div>
            <p className="text-xl font-bold text-slate-900">
              {activities.filter((a) => a.type === s.type).length}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 uppercase tracking-wide">Тип:</span>
          <div className="flex gap-1">
            {typeFilterButtons.map((b) => (
              <button
                key={b.value}
                onClick={() => setFilterType(b.value)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                  filterType === b.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 uppercase tracking-wide">Статус:</span>
          <div className="flex gap-1">
            {doneFilterButtons.map((b) => (
              <button
                key={b.value}
                onClick={() => setFilterDone(b.value)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                  filterDone === b.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Activity list */}
      <div className="space-y-2">
        {filtered.map((activity) => {
          const contact = contacts.find((c) => c.id === activity.contactId);
          const isOverdue =
            !activity.completed && activity.dueDate && new Date(activity.dueDate) < new Date();

          return (
            <div
              key={activity.id}
              className={`bg-white border rounded-lg px-4 py-3 flex items-start gap-3 transition-colors ${
                activity.completed
                  ? 'border-slate-100 opacity-60'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => updateActivity(activity.id, { completed: !activity.completed })}
                className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                  activity.completed
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'border-slate-300 hover:border-slate-500'
                }`}
              >
                {activity.completed && <Check className="h-3 w-3" />}
              </button>

              {/* Type icon */}
              <div className="p-1.5 bg-slate-100 border border-slate-200 rounded mt-0.5 flex-shrink-0 text-slate-600">
                {TYPE_ICONS[activity.type]}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <p className={`text-sm font-medium ${activity.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {activity.description}
                  </p>
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded border ${PRIORITY_CLASSES[activity.priority]}`}>
                    {PRIORITY_LABELS[activity.priority]}
                  </span>
                  {isOverdue && (
                    <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                      <AlertCircle className="h-3 w-3" />
                      Просрочено
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-1 flex-wrap">
                  {contact && (
                    <span className="text-xs text-slate-500">
                      {contact.firstName} {contact.lastName}
                      {contact.company && ` — ${contact.company}`}
                    </span>
                  )}
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatRelativeTime(activity.createdAt)}
                  </span>
                  {activity.dueDate && (
                    <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>
                      <Calendar className="h-3 w-3" />
                      до {formatDateTime(activity.dueDate)}
                    </span>
                  )}
                </div>
              </div>

              {/* Delete */}
              <button
                onClick={() => deleteActivity(activity.id)}
                className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded transition-colors flex-shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 bg-white border border-slate-200 rounded-lg">
            <Calendar className="h-8 w-8 mb-3" />
            <p className="text-sm font-medium">Активности не найдены</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setForm(EMPTY_FORM); }}
        title="Новая активность"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowModal(false); setForm(EMPTY_FORM); }}>
              Отмена
            </Button>
            <Button onClick={handleSave} disabled={!form.description.trim()}>
              Создать
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Тип"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ActivityType })}
              options={[
                { value: 'task', label: 'Задача' },
                { value: 'call', label: 'Звонок' },
                { value: 'meeting', label: 'Встреча' },
                { value: 'note', label: 'Заметка' },
              ]}
            />
            <Select
              label="Приоритет"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
              options={[
                { value: 'high', label: 'Высокий' },
                { value: 'medium', label: 'Средний' },
                { value: 'low', label: 'Низкий' },
              ]}
            />
          </div>
          <Textarea
            label="Описание *"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Опишите задачу..."
            rows={3}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Контакт"
              value={form.contactId}
              onChange={(e) => setForm({ ...form, contactId: e.target.value })}
              options={[
                { value: '', label: 'Не привязан' },
                ...contacts.map((c) => ({
                  value: c.id,
                  label: `${c.firstName} ${c.lastName}`,
                })),
              ]}
            />
            <Input
              label="Срок выполнения"
              type="datetime-local"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
