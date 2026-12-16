import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DAYS_OF_WEEK, PERIOD_SLOTS } from '../data/seedData';
import { DayOfWeek, DmsState, TimetableSlot, UserAccount } from '../types/dms';
import { canManageAcademics } from '../utils/dmsLogic';

interface TimetableViewProps {
  state: DmsState;
  account: UserAccount;
  onAddSlot: (slot: Omit<TimetableSlot, 'id'>) => { ok: boolean; error?: string };
  onDeleteSlot: (slotId: string) => void;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  state,
  account,
  onAddSlot,
  onDeleteSlot,
}) => {
  const canEdit = canManageAcademics(account.role);

  const studentSectionId =
    account.role === 'student'
      ? state.students.find((s) => s.id === account.linkedEntityId)?.sectionId
      : undefined;

  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    studentSectionId ?? state.sections[0]?.id ?? 'all',
  );

  // Add slot state
  const [offeringId, setOfferingId] = useState(state.offerings[0]?.id ?? '');
  const [day, setDay] = useState<DayOfWeek>('Mon');
  const [periodIndex, setPeriodIndex] = useState<number>(4);
  const [room, setRoom] = useState('Block-C 301');
  const [slotFeedback, setSlotFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const visibleSlots = useMemo(() => {
    return state.timetable.filter((slot) => {
      const off = state.offerings.find((o) => o.id === slot.offeringId);
      if (!off) return false;
      if (account.role === 'faculty' && account.linkedEntityId && selectedSectionId === 'my-classes') {
        return off.facultyId === account.linkedEntityId;
      }
      if (selectedSectionId !== 'all') {
        return off.sectionId === selectedSectionId;
      }
      return true;
    });
  }, [state.timetable, state.offerings, selectedSectionId, account]);

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const periodMeta = PERIOD_SLOTS.find((p) => p.periodIndex === periodIndex) ?? PERIOD_SLOTS[0];
    const res = onAddSlot({
      offeringId,
      day,
      periodIndex,
      startTime: periodMeta.startTime,
      endTime: periodMeta.endTime,
      room: room.trim() || 'Block-C 301',
    });
    if (!res.ok) {
      setSlotFeedback({ ok: false, text: res.error ?? 'Timetable conflict detected.' });
      return;
    }
    setSlotFeedback({ ok: true, text: `Scheduled ${day} Period ${periodIndex} successfully.` });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Weekly Academic Timetable
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monday to Saturday period grid with automatic section, faculty, and room conflict detection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="timetable-filter" className="text-xs font-medium text-slate-600 dark:text-slate-400">
            View:
          </label>
          <select
            id="timetable-filter"
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {account.role === 'faculty' && (
              <option value="my-classes">My Assigned Classes</option>
            )}
            {state.sections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.name}
              </option>
            ))}
            <option value="all">All Sections</option>
          </select>
        </div>
      </div>

      {canEdit && (
        <form
          onSubmit={handleAddSlot}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Schedule Timetable Slot
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div className="lg:col-span-2">
              <label htmlFor="tt-offering" className="block text-xs font-medium mb-1">
                Course Offering
              </label>
              <select
                id="tt-offering"
                value={offeringId}
                onChange={(e) => setOfferingId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {state.offerings.map((off) => {
                  const crs = state.courses.find((c) => c.id === off.courseId);
                  const sec = state.sections.find((s) => s.id === off.sectionId);
                  const fac = state.faculty.find((f) => f.id === off.facultyId);
                  return (
                    <option key={off.id} value={off.id}>
                      {crs?.code} · {sec?.name} ({fac?.fullName})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label htmlFor="tt-day" className="block text-xs font-medium mb-1">
                Day
              </label>
              <select
                id="tt-day"
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tt-period" className="block text-xs font-medium mb-1">
                Period
              </label>
              <select
                id="tt-period"
                value={periodIndex}
                onChange={(e) => setPeriodIndex(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {PERIOD_SLOTS.map((p) => (
                  <option key={p.periodIndex} value={p.periodIndex}>
                    P{p.periodIndex} ({p.label})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label htmlFor="tt-room" className="block text-xs font-medium mb-1">
                  Room
                </label>
                <input
                  id="tt-room"
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
          {slotFeedback && (
            <p
              role="status"
              className={`text-xs font-medium ${
                slotFeedback.ok
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {slotFeedback.text}
            </p>
          )}
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 w-32">Day</th>
                {PERIOD_SLOTS.map((p) => (
                  <th key={p.periodIndex} className="py-3 px-3">
                    <div>Period {p.periodIndex}</div>
                    <div className="font-mono font-normal text-[11px] text-slate-500 tabular-nums">
                      {p.label}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {DAYS_OF_WEEK.map((d) => (
                <tr key={d}>
                  <td className="py-3 px-4 font-display font-semibold text-sm text-slate-900 dark:text-slate-100 align-top">
                    {d}
                  </td>
                  {PERIOD_SLOTS.map((p) => {
                    const cellSlots = visibleSlots.filter(
                      (s) => s.day === d && s.periodIndex === p.periodIndex,
                    );
                    return (
                      <td key={p.periodIndex} className="py-2.5 px-2.5 align-top min-w-[140px]">
                        {cellSlots.length === 0 ? (
                          <span className="text-slate-300 dark:text-slate-700">—</span>
                        ) : (
                          <div className="space-y-2">
                            {cellSlots.map((slot) => {
                              const off = state.offerings.find((o) => o.id === slot.offeringId);
                              const crs = state.courses.find((c) => c.id === off?.courseId);
                              const sec = state.sections.find((s) => s.id === off?.sectionId);
                              const fac = state.faculty.find((f) => f.id === off?.facultyId);
                              return (
                                <div
                                  key={slot.id}
                                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
                                >
                                  <div className="flex items-start justify-between gap-1">
                                    <span className="font-mono font-semibold text-emerald-800 dark:text-emerald-400">
                                      {crs?.code}
                                    </span>
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() => onDeleteSlot(slot.id)}
                                        aria-label={`Remove ${crs?.code} on ${d} Period ${p.periodIndex}`}
                                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      </button>
                                    )}
                                  </div>
                                  <div className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
                                    {crs?.title}
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {sec?.name} · {slot.room}
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                    {fac?.fullName}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
