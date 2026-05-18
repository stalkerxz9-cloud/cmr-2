import { useState, useMemo } from 'react';
import { Search, Plus, Phone, Mail, Building, Edit, Trash2, Eye, Tag } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input, Select, Textarea } from '../components/ui/Input';
import { getInitials, formatDate, getScoreBg } from '../utils/formatters';
import type { Contact } from '../types';

const EMPTY_FORM: {
  firstName: string;
  lastName: string;
  company: string;
  position: string;
  email: string;
  phone: string;
  phoneType: 'mobile' | 'work' | 'home' | 'other';
  tags: string;
  source: string;
  notes: string;
  score: number;
} = {
  firstName: '',
  lastName: '',
  company: '',
  position: '',
  email: '',
  phone: '',
  phoneType: 'mobile',
  tags: '',
  source: '',
  notes: '',
  score: 50,
};

const SOURCE_OPTIONS = [
  { value: '', label: 'Не указан' },
  { value: 'Входящий звонок', label: 'Входящий звонок' },
  { value: 'Выставка', label: 'Выставка' },
  { value: 'Реклама ВКонтакте', label: 'Реклама ВКонтакте' },
  { value: 'SEO / Органика', label: 'SEO / Органика' },
  { value: 'Рекомендация', label: 'Рекомендация' },
  { value: 'Партнёры', label: 'Партнёры' },
  { value: 'Другое', label: 'Другое' },
];

export function ContactsPage() {
  const { contacts, addContact, updateContact, deleteContact, makeCall, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [viewContact, setViewContact] = useState<Contact | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    contacts.forEach((c) => c.tags.forEach((t) => tags.add(t)));
    return Array.from(tags);
  }, [contacts]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return contacts.filter((c) => {
      const matchSearch =
        !q ||
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q) ||
        c.phones.some((p) => p.number.includes(q)) ||
        c.emails.some((e) => e.toLowerCase().includes(q));
      const matchTag = !filterTag || c.tags.includes(filterTag);
      return matchSearch && matchTag;
    });
  }, [contacts, search, filterTag]);

  const openCreate = () => {
    setEditingContact(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (c: Contact) => {
    setEditingContact(c);
    setForm({
      firstName: c.firstName,
      lastName: c.lastName,
      company: c.company ?? '',
      position: c.position ?? '',
      email: c.emails[0] ?? '',
      phone: c.phones[0]?.number ?? '',
      phoneType: (c.phones[0]?.type ?? 'mobile') as 'mobile' | 'work' | 'home' | 'other',
      tags: c.tags.join(', '),
      source: c.source ?? '',
      notes: c.notes ?? '',
      score: c.score,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.firstName.trim() || !form.phone.trim()) return;
    const data = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      company: form.company.trim() || undefined,
      position: form.position.trim() || undefined,
      emails: form.email ? [form.email.trim()] : [],
      phones: form.phone
        ? [{ number: form.phone.trim(), type: form.phoneType, isPrimary: true }]
        : [],
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      source: form.source.trim() || undefined,
      notes: form.notes.trim() || undefined,
      score: form.score,
      createdBy: currentUser?.id ?? 'u1',
    };
    if (editingContact) {
      updateContact(editingContact.id, data);
    } else {
      addContact(data);
    }
    setShowModal(false);
  };

  const handleCall = (c: Contact) => {
    const phone = c.phones.find((p) => p.isPrimary)?.number ?? c.phones[0]?.number;
    if (phone) makeCall(phone, c.id);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Контакты</h1>
          <p className="text-sm text-slate-500 mt-0.5">{contacts.length} клиентов в базе</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Добавить контакт
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени, телефону, компании..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterTag('')}
            className={`px-2.5 py-1 text-xs rounded border transition-colors ${
              !filterTag
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
            }`}
          >
            Все
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setFilterTag(filterTag === tag ? '' : tag)}
              className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                filterTag === tag
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 ml-auto">Показано: {filtered.length}</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((contact) => (
          <div
            key={contact.id}
            className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 hover:shadow-sm transition-all"
          >
            {/* Score */}
            <div className="flex items-center justify-between mb-3">
              <div className={`text-xs font-semibold px-2 py-0.5 rounded border ${getScoreBg(contact.score)}`}>
                {contact.score}%
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setViewContact(contact)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                  title="Просмотр"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => openEdit(contact)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                  title="Редактировать"
                >
                  <Edit className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(contact.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Удалить"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Avatar + Name */}
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded bg-slate-200 flex items-center justify-center text-slate-700 text-xs font-semibold flex-shrink-0">
                {getInitials(`${contact.firstName} ${contact.lastName}`)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {contact.firstName} {contact.lastName}
                </p>
                {contact.company && (
                  <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                    <Building className="h-3 w-3 flex-shrink-0" />
                    {contact.company}
                    {contact.position && ` — ${contact.position}`}
                  </p>
                )}
              </div>
            </div>

            {/* Contact info */}
            <div className="space-y-1.5 mb-3">
              {contact.phones.slice(0, 1).map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleCall(contact)}
                  className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 group w-full"
                >
                  <Phone className="h-3 w-3 text-slate-400 group-hover:text-slate-700" />
                  <span>{p.number}</span>
                </button>
              ))}
              {contact.emails.slice(0, 1).map((e, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                  <Mail className="h-3 w-3 text-slate-400" />
                  <span className="truncate">{e}</span>
                </div>
              ))}
            </div>

            {/* Tags */}
            {contact.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {contact.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="default" size="sm">
                    {tag}
                  </Badge>
                ))}
                {contact.tags.length > 3 && (
                  <Badge variant="default" size="sm">+{contact.tags.length - 3}</Badge>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
              <span>{contact.source ?? '—'}</span>
              <span>{formatDate(contact.createdAt)}</span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-3 flex flex-col items-center justify-center py-16 text-slate-400">
            <Tag className="h-8 w-8 mb-3" />
            <p className="text-sm font-medium">Контакты не найдены</p>
            <p className="text-xs mt-1">Попробуйте изменить параметры поиска</p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingContact ? 'Редактировать контакт' : 'Новый контакт'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Отмена
            </Button>
            <Button onClick={handleSave} disabled={!form.firstName.trim() || !form.phone.trim()}>
              {editingContact ? 'Сохранить' : 'Создать'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Имя *"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              placeholder="Иван"
            />
            <Input
              label="Фамилия"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              placeholder="Иванов"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Компания"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="ООО Компания"
              icon={<Building className="h-3.5 w-3.5" />}
            />
            <Input
              label="Должность"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              placeholder="Директор"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Телефон *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+7 (999) 000-00-00"
              icon={<Phone className="h-3.5 w-3.5" />}
            />
            <Input
              label="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="client@company.ru"
              icon={<Mail className="h-3.5 w-3.5" />}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Теги (через запятую)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="VIP, Горячий лид"
              icon={<Tag className="h-3.5 w-3.5" />}
            />
            <Select
              label="Источник"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              options={SOURCE_OPTIONS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 uppercase tracking-wide mb-1">
              Оценка лида: {form.score}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.score}
              onChange={(e) => setForm({ ...form, score: Number(e.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-0.5">
              <span>Холодный</span>
              <span>Тёплый</span>
              <span>Горячий</span>
            </div>
          </div>
          <Textarea
            label="Заметки"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Дополнительная информация о клиенте..."
            rows={3}
          />
        </div>
      </Modal>

      {/* View contact modal */}
      {viewContact && (
        <Modal
          isOpen={!!viewContact}
          onClose={() => setViewContact(null)}
          title={`${viewContact.firstName} ${viewContact.lastName}`}
          size="md"
          footer={
            <>
              <Button variant="outline" onClick={() => setViewContact(null)}>
                Закрыть
              </Button>
              <Button
                icon={<Phone className="h-4 w-4" />}
                variant="success"
                onClick={() => {
                  handleCall(viewContact);
                  setViewContact(null);
                }}
              >
                Позвонить
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="h-12 w-12 rounded bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-lg">
                {getInitials(`${viewContact.firstName} ${viewContact.lastName}`)}
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {viewContact.firstName} {viewContact.lastName}
                </p>
                {viewContact.position && (
                  <p className="text-sm text-slate-500">{viewContact.position}</p>
                )}
                {viewContact.company && (
                  <p className="text-sm text-slate-500">{viewContact.company}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Телефоны</p>
                {viewContact.phones.map((p, i) => (
                  <p key={i} className="text-slate-900">{p.number}</p>
                ))}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Email</p>
                {viewContact.emails.map((e, i) => (
                  <p key={i} className="text-slate-900 text-xs">{e}</p>
                ))}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Источник</p>
                <p className="text-slate-900">{viewContact.source ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Оценка лида</p>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getScoreBg(viewContact.score)}`}>
                  {viewContact.score}%
                </span>
              </div>
            </div>

            {viewContact.tags.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Теги</p>
                <div className="flex flex-wrap gap-1.5">
                  {viewContact.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              </div>
            )}

            {viewContact.notes && (
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Заметки</p>
                <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded p-3">
                  {viewContact.notes}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Delete confirm */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Подтверждение удаления"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteConfirm) {
                  useStore.getState().deleteContact(deleteConfirm);
                  setDeleteConfirm(null);
                }
              }}
            >
              Удалить
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Вы уверены, что хотите удалить этот контакт? Действие невозможно отменить.
        </p>
      </Modal>
    </div>
  );
}
