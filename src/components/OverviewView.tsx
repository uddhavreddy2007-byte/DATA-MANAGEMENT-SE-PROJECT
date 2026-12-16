import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ActiveTab, DmsState, UserAccount } from '../types/dms';
import {
  buildAttendanceReportRows,
  calculateStudentAttendanceSummary,
  filterVisibleNotices,
} from '../utils/dmsLogic';

interface OverviewViewProps {
  state: DmsState;
  account: UserAccount;
  onNavigate: (tab: ActiveTab) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  account,
  onNavigate,
}) => {
  const visibleNotices = filterVisibleNotices(state.notices, account.role).slice(0, 3);
  const currentStudent =
    account.role === 'student'
      ? state.students.find((s) => s.id === account.linkedEntityId) ?? state.students[0]
      : null;
  const currentFaculty =
    account.role === 'faculty' || account.role === 'hod'
      ? state.faculty.find((f) => f.id === account.linkedEntityId) ?? state.faculty[0]
      : null;

  const studentSummary = currentStudent
    ? calculateStudentAttendanceSummary(currentStudent.id, state)
    : null;

  const facultyOfferings = currentFaculty
    ? state.offerings.filter((o) => o.facultyId === currentFaculty.id)
    : [];

  const reportRows = buildAttendanceReportRows(state);
  const belowThresholdCount = reportRows.filter((r) => r.statusLabel === 'Below 75%').length;
  const avgAttendance =
    reportRows.length > 0
      ? Math.round(reportRows.reduce((sum, r) => sum + r.percentage, 0) / reportRows.length)
      : 100;

  const kpis =
    account.role === 'student' && studentSummary && currentStudent
      ? [
          {
            label: 'Overall Attendance',
            value: `${studentSummary.overall.percentage}%`,
            detail: `${studentSummary.overall.presentCount} of ${studentSummary.overall.totalClasses} classes attended`,
          },
          {
            label: 'Enrolled Courses',
            value: String(studentSummary.courses.length),
            detail: `Semester ${currentStudent.semester} · ${
              state.sections.find((s) => s.id === currentStudent.sectionId)?.name ?? 'CSE-AIML'
            }`,
          },
          {
            label: 'Roll Number',
            value: currentStudent.rollNumber,
            detail: `Batch ${currentStudent.batch}`,
          },
          {
            label: 'Department Notices',
            value: String(filterVisibleNotices(state.notices, account.role).length),
            detail: 'Active circulars & schedules',
          },
        ]
      : account.role === 'faculty' && currentFaculty
        ? [
            {
              label: 'Assigned Courses',
              value: String(facultyOfferings.length),
              detail: `${currentFaculty.designation} · ${currentFaculty.officeRoom}`,
            },
            {
              label: 'Enrolled Learners',
              value: String(
                new Set(
                  state.enrollments
                    .filter((e) => facultyOfferings.some((o) => o.id === e.offeringId))
                    .map((e) => e.studentId),
                ).size,
              ),
              detail: 'Across assigned sections',
            },
            {
              label: 'Recorded Sessions',
              value: String(
                new Set(
                  state.attendance
                    .filter((a) => a.markedByFacultyId === currentFaculty.id)
                    .map((a) => `${a.classDate}-${a.enrollmentId.split('-').slice(-2).join('-')}`),
                ).size,
              ),
              detail: 'Submitted class attendance logs',
            },
            {
              label: 'Faculty Notices',
              value: String(filterVisibleNotices(state.notices, account.role).length),
              detail: 'Departmental circulars',
            },
          ]
        : [
            {
              label: 'Enrolled Students',
              value: String(state.students.length),
              detail: `${state.sections.length} active sections · Sem 5`,
            },
            {
              label: 'Faculty Members',
              value: String(state.faculty.length),
              detail: `${state.offerings.length} course allocations`,
            },
            {
              label: 'Department Attendance',
              value: `${avgAttendance}%`,
              detail: `${belowThresholdCount} course enrollments below 75%`,
            },
            {
              label: 'Active Notices',
              value: String(state.notices.length),
              detail: `${state.courses.length} active curriculum courses`,
            },
          ];

  const mondayOrFirstSlots = state.timetable
    .filter((slot) => {
      if (account.role === 'student' && currentStudent) {
        const off = state.offerings.find((o) => o.id === slot.offeringId);
        return off?.sectionId === currentStudent.sectionId;
      }
      if (account.role === 'faculty' && currentFaculty) {
        const off = state.offerings.find((o) => o.id === slot.offeringId);
        return off?.facultyId === currentFaculty.id;
      }
      return true;
    })
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
            {state.department.institution} · {state.department.name} · {state.department.academicYear}
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Welcome back, {account.displayName}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {account.role === 'student' && 'Review your course attendance, weekly timetable, and departmental circulars.'}
            {account.role === 'faculty' && 'Record class attendance for assigned offerings and inspect section schedules.'}
            {account.role === 'hod' && 'Monitor attendance thresholds, manage course allocations, and publish department notices.'}
            {account.role === 'admin' && 'Maintain student and faculty master records, curriculum offerings, and timetables.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onNavigate(
              account.role === 'faculty'
                ? 'attendance'
                : account.role === 'student'
                  ? 'attendance'
                  : account.role === 'hod'
                    ? 'reports'
                    : 'directory',
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <span>
            {account.role === 'faculty'
              ? 'Mark Attendance'
              : account.role === 'student'
                ? 'View My Attendance'
                : account.role === 'hod'
                  ? 'Open Attendance Reports'
                  : 'Manage Directory'}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2 tabular-nums">
              {kpi.value}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
              {kpi.detail}
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Upcoming Timetable Slots
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              Full timetable
            </button>
          </div>
          {mondayOrFirstSlots.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No timetable slots scheduled yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {mondayOrFirstSlots.map((slot) => {
                const off = state.offerings.find((o) => o.id === slot.offeringId);
                const crs = state.courses.find((c) => c.id === off?.courseId);
                const sec = state.sections.find((s) => s.id === off?.sectionId);
                const fac = state.faculty.find((f) => f.id === off?.facultyId);
                return (
                  <div key={slot.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {crs?.code} · {crs?.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {sec?.name} · {fac?.fullName} · {slot.room}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {slot.day} · Period {slot.periodIndex}
                      </div>
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {slot.startTime} – {slot.endTime}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Notices
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              View all notices
            </button>
          </div>
          {visibleNotices.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No notices published for your role.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleNotices.map((notice) => (
                <div key={notice.id} className="py-3.5 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {notice.category} · {notice.audience} · <span className="font-mono tabular-nums">{notice.createdAt}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {notice.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {notice.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
