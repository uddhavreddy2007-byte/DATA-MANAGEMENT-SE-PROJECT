import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AttendanceStatus, DmsState, UserAccount } from '../types/dms';
import {
  buildAttendanceReportRows,
  calculateStudentAttendanceSummary,
  canMarkAttendance,
  validateAttendanceSubmission,
} from '../utils/dmsLogic';

interface AttendanceViewProps {
  state: DmsState;
  account: UserAccount;
  onSubmitAttendance: (
    offeringId: string,
    classDate: string,
    marks: Record<string, AttendanceStatus>,
    markedByFacultyId: string,
  ) => { updatedCount: number; insertedCount: number };
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  state,
  account,
  onSubmitAttendance,
}) => {
  const isMarker = canMarkAttendance(account.role);

  // Offerings visible to marker (faculty sees assigned; HOD/Admin sees all)
  const assignableOfferings = useMemo(() => {
    if (account.role === 'faculty' && account.linkedEntityId) {
      const assigned = state.offerings.filter((o) => o.facultyId === account.linkedEntityId);
      return assigned.length > 0 ? assigned : state.offerings;
    }
    return state.offerings;
  }, [state.offerings, account]);

  const [selectedOfferingId, setSelectedOfferingId] = useState(
    assignableOfferings[0]?.id ?? '',
  );
  const [classDate, setClassDate] = useState('2026-12-16');
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const offeringEnrollments = useMemo(
    () => state.enrollments.filter((e) => e.offeringId === selectedOfferingId),
    [state.enrollments, selectedOfferingId],
  );

  // Check if attendance already exists for this offering + date
  const existingForDate = useMemo(() => {
    const map: Record<string, AttendanceStatus> = {};
    let count = 0;
    for (const enr of offeringEnrollments) {
      const rec = state.attendance.find(
        (a) => a.enrollmentId === enr.id && a.classDate === classDate,
      );
      if (rec) {
        map[enr.id] = rec.status;
        count += 1;
      }
    }
    return { map, hasExisting: count > 0 };
  }, [offeringEnrollments, state.attendance, classDate]);

  // Preload existing records when offering or date changes (without clearing save feedback)
  useEffect(() => {
    setMarks(existingForDate.map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOfferingId, classDate]);

  useEffect(() => {
    setFeedback(null);
  }, [selectedOfferingId, classDate]);

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    for (const enr of offeringEnrollments) {
      next[enr.id] = 'Present';
    }
    setMarks(next);
    setFeedback(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAttendanceSubmission(
      selectedOfferingId,
      classDate,
      state.enrollments,
      marks,
    );
    if (!validation.valid) {
      setFeedback({ ok: false, text: validation.error ?? 'Incomplete attendance entry.' });
      return;
    }

    const facultyId =
      account.linkedEntityId ??
      state.offerings.find((o) => o.id === selectedOfferingId)?.facultyId ??
      state.faculty[0]?.id ??
      'fac-1';

    const result = onSubmitAttendance(selectedOfferingId, classDate, marks, facultyId);
    if (result.updatedCount > 0 && result.insertedCount === 0) {
      setFeedback({
        ok: true,
        text: `Attendance updated for ${result.updatedCount} enrolled students on ${classDate} (existing session overwritten cleanly).`,
      });
    } else {
      setFeedback({
        ok: true,
        text: `Attendance saved for ${result.insertedCount + result.updatedCount} enrolled students on ${classDate}.`,
      });
    }
  };

  // Student Attendance View
  if (!isMarker) {
    const student =
      state.students.find((s) => s.id === account.linkedEntityId) ?? state.students[0];
    if (!student) {
      return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
          Student profile not linked.
        </div>
      );
    }
    const summary = calculateStudentAttendanceSummary(student.id, state);
    const recentLogs = state.attendance
      .filter((a) => summary.courses.some((c) => c.enrollmentId === a.enrollmentId))
      .sort((a, b) => b.classDate.localeCompare(a.classDate))
      .slice(0, 15);

    return (
      <div className="space-y-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {student.rollNumber} · {state.sections.find((s) => s.id === student.sectionId)?.name}
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {student.fullName} — Attendance Record
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Minimum institutional attendance requirement is 75% per course.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div
              className={`font-display text-3xl font-bold tabular-nums ${
                summary.overall.belowThreshold
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {summary.overall.percentage}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {summary.overall.presentCount} / {summary.overall.totalClasses} classes attended
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Course-Wise Attendance Breakdown
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Faculty</th>
                  <th className="py-3 px-4 text-right">Attended</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Percentage</th>
                  <th className="py-3 px-4">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {summary.courses.map((crs) => (
                  <tr key={crs.offeringId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs font-semibold mr-2">{crs.courseCode}</span>
                      <span className="font-medium">{crs.courseTitle}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{crs.facultyName}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{crs.stats.presentCount}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{crs.stats.totalClasses}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {crs.stats.percentage}%
                    </td>
                    <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                      {crs.stats.totalClasses === 0 ? (
                        <span className="text-slate-500">No sessions yet</span>
                      ) : crs.stats.belowThreshold ? (
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Below 75%</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Nominal</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Session Log
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {recentLogs.map((log) => {
                  const crs = summary.courses.find((c) => c.enrollmentId === log.enrollmentId);
                  return (
                    <tr key={log.id}>
                      <td className="py-2.5 px-4 font-mono text-xs tabular-nums">{log.classDate}</td>
                      <td className="py-2.5 px-4">
                        <span className="font-mono text-xs mr-2">{crs?.courseCode}</span>
                        <span>{crs?.courseTitle}</span>
                      </td>
                      <td className="py-2.5 px-4 text-xs font-semibold">
                        <span
                          className={
                            log.status === 'Present'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // Faculty / HOD / Admin Attendance Marking View
  const currentOffering = state.offerings.find((o) => o.id === selectedOfferingId);
  const currentCourse = state.courses.find((c) => c.id === currentOffering?.courseId);
  const currentSection = state.sections.find((s) => s.id === currentOffering?.sectionId);
  const markedCount = offeringEnrollments.filter((e) => marks[e.id]).length;
  const presentMarkedCount = offeringEnrollments.filter((e) => marks[e.id] === 'Present').length;
  const courseStatsRows = buildAttendanceReportRows(
    state,
    currentOffering?.sectionId ?? 'all',
    currentOffering?.courseId ?? 'all',
  );

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Record Class Attendance
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose an assigned course offering and class date, mark Present or Absent for every student, and save.
              </p>
            </div>
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap self-start"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mark All Present</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="att-offering" className="block text-xs font-medium mb-1">
                Course Offering
              </label>
              <select
                id="att-offering"
                value={selectedOfferingId}
                onChange={(e) => setSelectedOfferingId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {assignableOfferings.map((off) => {
                  const crs = state.courses.find((c) => c.id === off.courseId);
                  const sec = state.sections.find((s) => s.id === off.sectionId);
                  return (
                    <option key={off.id} value={off.id}>
                      {crs?.code} · {crs?.title} ({sec?.name})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label htmlFor="att-date" className="block text-xs font-medium mb-1">
                Class Date
              </label>
              <input
                id="att-date"
                type="date"
                value={classDate}
                onChange={(e) => setClassDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
          </div>

          {existingForDate.hasExisting && (
            <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Existing attendance found for {currentCourse?.code} ({currentSection?.name}) on {classDate}. Saving will update those records in place without creating duplicates.
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-right">Term %</th>
                <th className="py-3 px-4 text-right">Attendance Mark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {offeringEnrollments.map((enr) => {
                const stu = state.students.find((s) => s.id === enr.studentId);
                if (!stu) return null;
                const currentMark = marks[enr.id];
                const statRow = courseStatsRows.find((r) => r.rollNumber === stu.rollNumber);
                return (
                  <tr key={enr.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                      {stu.rollNumber}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {stu.fullName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                      {statRow ? `${statRow.percentage}% (${statRow.presentCount}/${statRow.totalClasses})` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setMarks((prev) => ({ ...prev, [enr.id]: 'Present' }))}
                          aria-pressed={currentMark === 'Present'}
                          aria-label={`Mark ${stu.fullName} Present`}
                          className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                            currentMark === 'Present'
                              ? 'bg-emerald-700 text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => setMarks((prev) => ({ ...prev, [enr.id]: 'Absent' }))}
                          aria-pressed={currentMark === 'Absent'}
                          aria-label={`Mark ${stu.fullName} Absent`}
                          className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                            currentMark === 'Absent'
                              ? 'bg-rose-600 text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            Marked {markedCount} of {offeringEnrollments.length} enrolled students · {presentMarkedCount} Present
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {existingForDate.hasExisting ? 'Update Attendance' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`px-6 py-3 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold ${
              feedback.ok
                ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/30'
                : 'text-rose-700 dark:text-rose-400 bg-rose-50/60 dark:bg-rose-950/30'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </form>
    </div>
  );
};
