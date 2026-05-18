import { useState, useMemo } from 'react';
import {
  Search, Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed,
  Clock, Bot, ChevronDown, ChevronUp, RotateCcw, Play,
  Check, X, Loader2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import {
  formatDuration, formatRelativeTime, formatDateTime,
  getSentimentLabel, getSentimentColor,
} from '../utils/formatters';
import type { Call } from '../types';

type FilterStatus = 'all' | 'completed' | 'missed' | 'active';
type FilterType = 'all' | 'incoming' | 'outgoing';

export function CallsPage() {
  const { calls, contacts, makeCall, updateCall, simulateAnalysisComplete } = useStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [dialNumber, setDialNumber] = useState('');
  const [showDialer, setShowDialer] = useState(false);
  const [expandedTranscript, setExpandedTranscript] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return calls.filter((call) => {
      const contact = contacts.find((c) => c.id === call.contactId);
      const matchSearch =
        !q ||
        call.phoneNumber.includes(q) ||
        (contact && `${contact.firstName} ${contact.lastName}`.toLowerCase().includes(q));
      const matchStatus = filterStatus === 'all' || call.status === filterStatus;
      const matchType = filterType === 'all' || call.type === filterType;
      return matchSearch && matchStatus && matchType;
    });
  }, [calls, contacts, search, filterStatus, filterType]);

  const handleMakeCall = () => {
    if (dialNumber.trim()) {
      makeCall(dialNumber.trim());
      setShowDialer(false);
      setDialNumber('');
    }
  };

  const handleReanalyze = (callId: string) => {
    updateCall(callId, { analysisStatus: 'processing' });
    setTimeout(() => simulateAnalysisComplete(callId), 3000);
  };

  const getCallIcon = (call: Call) => {
    if (call.status === 'missed') return <PhoneMissed className="h-4 w-4" />;
    if (call.type === 'incoming') return <PhoneIncoming className="h-4 w-4" />;
    return <PhoneOutgoing className="h-4 w-4" />;
  };

  const getCallColors = (call: Call): string => {
    if (call.status === 'missed') return 'text-red-600 bg-red-50 border-red-200';
    if (call.type === 'incoming') return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    return 'text-slate-700 bg-slate-100 border-slate-200';
  };

  const getStatusBadge = (call: Call) => {
    if (call.status === 'active')
      return <Badge variant="info"><span className="mr-1 h-1.5 w-1.5 rounded-full bg-blue-500 inline-block" />Активный</Badge>;
    if (call.status === 'missed') return <Badge variant="danger">Пропущен</Badge>;
    if (call.status === 'completed') return <Badge variant="success">Завершён</Badge>;
    return <Badge>{call.status}</Badge>;
  };

  const getAnalysisBadge = (call: Call) => {
    if (call.analysisStatus === 'completed')
      return <Badge variant="purple">ИИ готов</Badge>;
    if (call.analysisStatus === 'processing')
      return <Badge variant="info">Анализ...</Badge>;
    if (call.analysisStatus === 'failed')
      return <Badge variant="danger">Ошибка ИИ</Badge>;
    return <Badge variant="default">Ожидает</Badge>;
  };

  const statusButtons: { value: FilterStatus; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'completed', label: 'Завершённые' },
    { value: 'missed', label: 'Пропущенные' },
    { value: 'active', label: 'Активные' },
  ];

  const typeButtons: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'incoming', label: 'Входящие' },
    { value: 'outgoing', label: 'Исходящие' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Журнал звонков</h1>
          <p className="text-sm text-slate-500 mt-0.5">{calls.length} записей</p>
        </div>
        <Button icon={<Phone className="h-4 w-4" />} onClick={() => setShowDialer(true)}>
          Новый звонок
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по номеру или имени..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400 focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 uppercase tracking-wide">Статус:</span>
            <div className="flex gap-1">
              {statusButtons.map((b) => (
                <button
                  key={b.value}
                  onClick={() => setFilterStatus(b.value)}
                  className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                    filterStatus === b.value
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
            <span className="text-xs text-slate-500 uppercase tracking-wide">Тип:</span>
            <div className="flex gap-1">
              {typeButtons.map((b) => (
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
          <span className="ml-auto text-xs text-slate-500">
            {filtered.length} из {calls.length}
          </span>
        </div>
      </div>

      {/* Calls list */}
      <div className="space-y-2">
        {filtered.map((call) => {
          const contact = contacts.find((c) => c.id === call.contactId);
          const analysis = call.analysis;

          return (
            <div
              key={call.id}
              className="bg-white border border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
            >
              <div
                className="flex items-center gap-4 px-4 py-3 cursor-pointer"
                onClick={() => setSelectedCall(call)}
              >
                {/* Icon */}
                <div className={`p-1.5 rounded border ${getCallColors(call)}`}>
                  {getCallIcon(call)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 grid grid-cols-2 gap-x-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {contact
                        ? `${contact.firstName} ${contact.lastName}`
                        : 'Неизвестный'}
                    </p>
                    <p className="text-xs text-slate-500">{call.phoneNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{formatRelativeTime(call.startedAt)}</p>
                    {call.duration > 0 && (
                      <p className="text-xs text-slate-400 flex items-center justify-end gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {formatDuration(call.duration)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Badges */}
                <div className="hidden md:flex items-center gap-2 flex-shrink-0">
                  {getStatusBadge(call)}
                  {getAnalysisBadge(call)}
                </div>

                {/* AI score */}
                {analysis && (
                  <div className="hidden lg:block text-right flex-shrink-0">
                    <p className={`text-sm font-bold ${
                      analysis.score >= 70 ? 'text-emerald-600'
                      : analysis.score >= 40 ? 'text-amber-500'
                      : 'text-red-500'
                    }`}>
                      {analysis.score}%
                    </p>
                    <p className="text-xs text-slate-400">{getSentimentLabel(analysis.sentiment)}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {call.analysisStatus === 'processing' && (
                    <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
                  )}
                  {call.analysisStatus !== 'processing' && call.status === 'completed' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleReanalyze(call.id); }}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                      title="Повторный анализ"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* AI summary strip */}
              {analysis && (
                <div className="px-4 pb-3 border-t border-slate-100 pt-2 flex items-start gap-2">
                  <Bot className="h-3.5 w-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-slate-500 line-clamp-2">
                    <span className="font-medium text-slate-700">ИИ: </span>
                    {analysis.summary}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 bg-white border border-slate-200 rounded-lg">
            <Phone className="h-8 w-8 mb-3" />
            <p className="text-sm font-medium">Звонки не найдены</p>
            <p className="text-xs mt-1">Попробуйте изменить фильтры</p>
          </div>
        )}
      </div>

      {/* Dialer Modal */}
      <Modal
        isOpen={showDialer}
        onClose={() => setShowDialer(false)}
        title="Исходящий звонок"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDialer(false)}>
              Отмена
            </Button>
            <Button
              variant="success"
              icon={<Phone className="h-4 w-4" />}
              onClick={handleMakeCall}
              disabled={!dialNumber.trim()}
            >
              Позвонить
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Введите номер телефона. В демо-режиме используется мок-провайдер MCN Telecom.
          </p>
          <input
            type="text"
            value={dialNumber}
            onChange={(e) => setDialNumber(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleMakeCall()}
            placeholder="+7 (999) 000-00-00"
            autoFocus
            className="w-full px-4 py-3 text-lg border border-slate-200 rounded text-center font-mono focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((d) => (
              <button
                key={d}
                onClick={() => setDialNumber((prev) => prev + d)}
                className="py-3 text-sm font-medium border border-slate-200 rounded hover:bg-slate-50 active:bg-slate-100 transition-colors"
              >
                {d}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 text-center">
            Демо-режим: звонок симулируется. ИИ-анализ запустится автоматически.
          </p>
        </div>
      </Modal>

      {/* Call Detail Modal */}
      {selectedCall && (
        <Modal
          isOpen={!!selectedCall}
          onClose={() => { setSelectedCall(null); setExpandedTranscript(false); }}
          title={`Детали звонка — ${selectedCall.phoneNumber}`}
          size="xl"
          footer={
            <>
              <Button variant="outline" onClick={() => setSelectedCall(null)}>
                Закрыть
              </Button>
              {selectedCall.status === 'completed' && selectedCall.analysisStatus !== 'processing' && (
                <Button
                  variant="secondary"
                  icon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => { handleReanalyze(selectedCall.id); setSelectedCall(null); }}
                >
                  Повторный анализ
                </Button>
              )}
            </>
          }
        >
          <div className="space-y-5">
            {/* Call info grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Тип', value: selectedCall.type === 'incoming' ? 'Входящий' : 'Исходящий' },
                { label: 'Статус', value: selectedCall.status === 'completed' ? 'Завершён' : selectedCall.status === 'missed' ? 'Пропущен' : selectedCall.status },
                { label: 'Длительность', value: selectedCall.duration > 0 ? formatDuration(selectedCall.duration) : '—' },
                { label: 'Провайдер', value: selectedCall.providerName },
              ].map((item) => (
                <div key={item.label} className="bg-slate-50 border border-slate-200 rounded p-3">
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{item.label}</p>
                  <p className="text-sm font-medium text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
              <p>Начало: <span className="text-slate-700">{formatDateTime(selectedCall.startedAt)}</span></p>
              {selectedCall.endedAt && <p>Конец: <span className="text-slate-700">{formatDateTime(selectedCall.endedAt)}</span></p>}
              <p>ID: <span className="font-mono text-slate-700">{selectedCall.providerCallId}</span></p>
              <p>Запись: <span className="text-slate-700">{selectedCall.recordingStatus}</span></p>
            </div>

            {/* Recording */}
            {selectedCall.recordingUrl && (
              <div className="border border-slate-200 rounded p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Play className="h-4 w-4 text-slate-600" />
                  <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Запись разговора</p>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 rounded px-3 py-2">
                  <button className="h-7 w-7 bg-slate-900 rounded flex items-center justify-center flex-shrink-0">
                    <Play className="h-3 w-3 text-white" />
                  </button>
                  <div className="flex-1 h-1 bg-slate-200 rounded" />
                  <span className="text-xs text-slate-500 font-mono">{formatDuration(selectedCall.duration)}</span>
                </div>
                <p className="text-xs text-slate-400 mt-2 font-mono truncate">{selectedCall.recordingUrl}</p>
              </div>
            )}

            {/* AI Analysis */}
            {selectedCall.analysis ? (
              <div className="border border-slate-200 rounded">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-slate-600" />
                    <p className="text-xs font-semibold text-slate-900 uppercase tracking-wide">ИИ-анализ</p>
                  </div>
                  <span className="text-xs text-slate-400">{selectedCall.analysis.modelUsed}</span>
                </div>

                <div className="p-4 space-y-4">
                  {/* Scores */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center border border-slate-200 rounded p-3">
                      <p className={`text-2xl font-bold ${
                        selectedCall.analysis.score >= 70 ? 'text-emerald-600'
                        : selectedCall.analysis.score >= 40 ? 'text-amber-500'
                        : 'text-red-500'
                      }`}>
                        {selectedCall.analysis.score}%
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Вероятность сделки</p>
                    </div>
                    <div className="text-center border border-slate-200 rounded p-3">
                      <p className={`text-sm font-semibold ${getSentimentColor(selectedCall.analysis.sentiment)}`}>
                        {getSentimentLabel(selectedCall.analysis.sentiment)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Тональность</p>
                    </div>
                    <div className="text-center border border-slate-200 rounded p-3">
                      <p className="text-2xl font-bold text-slate-900">
                        {selectedCall.analysis.checklistPassed.length}/
                        {selectedCall.analysis.checklistPassed.length + selectedCall.analysis.checklistFailed.length}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Пунктов скрипта</p>
                    </div>
                  </div>

                  {/* Summary */}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Резюме</p>
                    <p className="text-sm text-slate-700 bg-slate-50 border border-slate-100 rounded p-3 leading-relaxed">
                      {selectedCall.analysis.summary}
                    </p>
                  </div>

                  {/* Entities */}
                  {Object.keys(selectedCall.analysis.entities).length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {selectedCall.analysis.entities.product && (
                        <div className="bg-slate-50 border border-slate-200 rounded p-2">
                          <p className="text-xs text-slate-500 mb-0.5">Продукт</p>
                          <p className="text-xs font-medium text-slate-900">{selectedCall.analysis.entities.product}</p>
                        </div>
                      )}
                      {selectedCall.analysis.entities.amount && (
                        <div className="bg-slate-50 border border-slate-200 rounded p-2">
                          <p className="text-xs text-slate-500 mb-0.5">Сумма / Бюджет</p>
                          <p className="text-xs font-medium text-slate-900">{selectedCall.analysis.entities.amount}</p>
                        </div>
                      )}
                      {selectedCall.analysis.entities.date && (
                        <div className="bg-slate-50 border border-slate-200 rounded p-2">
                          <p className="text-xs text-slate-500 mb-0.5">Дата</p>
                          <p className="text-xs font-medium text-slate-900">{selectedCall.analysis.entities.date}</p>
                        </div>
                      )}
                      {selectedCall.analysis.entities.nextAction && (
                        <div className="bg-slate-50 border border-slate-200 rounded p-2">
                          <p className="text-xs text-slate-500 mb-0.5">Следующий шаг</p>
                          <p className="text-xs font-medium text-slate-900">{selectedCall.analysis.entities.nextAction}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Objections */}
                  {selectedCall.analysis.objections.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Возражения</p>
                      <div className="space-y-1">
                        {selectedCall.analysis.objections.map((obj, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm text-slate-700">
                            <X className="h-3.5 w-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                            {obj}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Checklist */}
                  <div className="grid grid-cols-2 gap-4">
                    {selectedCall.analysis.checklistPassed.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Выполнено</p>
                        <div className="space-y-1">
                          {selectedCall.analysis.checklistPassed.map((item, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                              <Check className="h-3.5 w-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedCall.analysis.checklistFailed.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Не выполнено</p>
                        <div className="space-y-1">
                          {selectedCall.analysis.checklistFailed.map((item, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                              <X className="h-3.5 w-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Transcript */}
                  {selectedCall.analysis.transcription.length > 0 && (
                    <div>
                      <button
                        onClick={() => setExpandedTranscript(!expandedTranscript)}
                        className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 uppercase tracking-wide"
                      >
                        {expandedTranscript ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        Транскрипция ({selectedCall.analysis.transcription.length} реплик)
                      </button>
                      {expandedTranscript && (
                        <div className="mt-3 space-y-3 border border-slate-200 rounded p-3 max-h-64 overflow-y-auto">
                          {selectedCall.analysis.transcription.map((seg, i) => (
                            <div key={i} className={`flex gap-3 ${seg.speaker === 'client' ? 'flex-row-reverse' : ''}`}>
                              <div className={`h-6 w-6 rounded flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                                seg.speaker === 'operator' ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-700'
                              }`}>
                                {seg.speaker === 'operator' ? 'О' : 'К'}
                              </div>
                              <div className={`flex-1 ${seg.speaker === 'client' ? 'text-right' : ''}`}>
                                <p className="text-xs text-slate-700 leading-relaxed">{seg.text}</p>
                                <p className="text-xs text-slate-400 mt-0.5">{seg.startTime}s — {seg.endTime}s</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : selectedCall.analysisStatus === 'processing' ? (
              <div className="flex items-center gap-3 border border-slate-200 rounded p-4 text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                <p className="text-sm">ИИ анализирует разговор...</p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded p-4 text-center text-slate-400">
                <Bot className="h-6 w-6 mx-auto mb-2" />
                <p className="text-sm font-medium">ИИ-анализ не выполнен</p>
                {selectedCall.status === 'completed' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-3"
                    onClick={() => { handleReanalyze(selectedCall.id); setSelectedCall(null); }}
                  >
                    Запустить анализ
                  </Button>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
