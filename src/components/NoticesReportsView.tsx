import React, { useMemo, useState } from 'react';
import { Download, Send, Trash2 } from 'lucide-react';
import { DmsState, Notice, NoticeAudience, UserAccount } from '../types/dms';
import {
  buildAttendanceReportRows,
  canPublishNotice,
  filterVisibleNotices,
  generateAttendanceCsv,
  isValidNoticePayload,
} from '../utils/dmsLogic';

interface NoticesViewProps {
  state: DmsState;
  account: UserAccount;
  onPublishNotice: (notice: Omit<Notice, 'id' | 'createdAt'>) => void;
  onDeleteNotice: (noticeId: string) => void;
}

export const NoticesView: React.FC<NoticesViewProps> = ({
  state,
  account,
  onPublishNotice,
  onDeleteNotice,
}) => {
  const canPublish = canPublishNotice(account.role);
  const visibleNotices = useMemo(
    () => filterVisibleNotices(state.notices, account.role),
    [state.notices, account.role],
  );

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<NoticeAudience>('All');
  const [category, setCategory] = useState<Notice['category']>('Department');
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = isValidNoticePayload(title, body, audience);
    if (!check.valid) {
      setError(check.error ?? 'Invalid notice details.');
      return;
    }
    onPublishNotice({
      title: title.trim(),
      body: body.trim(),
      audience,
      category,
      authorName: account.displayName,
      authorRole: account.role,
    });
    setTitle('');
    setBody('');
    setError(null);
    setStatusMsg('Notice published to the department board.');
    setTimeout(() => setStatusMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {canPublish ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Publish Department Notice
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Circulars are immediately visible to matching roles in the workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label htmlFor="notice-audience" className="block text-xs font-medium mb-1">
                Target Audience
              </label>
              <select
                id="notice-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value as NoticeAudience)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="All">All (Students &amp; Faculty)</option>
                <option value="Students">Students Only</option>
                <option value="Faculty">Faculty Only</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="notice-category" className="block text-xs font-medium mb-1">
                Category
              </label>
              <select
                id="notice-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Notice['category'])}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Department">Department</option>
                <option value="Academic">Academic</option>
                <option value="Examination">Examination</option>
                <option value="Placement">Placement</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="notice-title" className="block text-xs font-medium mb-1">
                Notice Title
              </label>
              <input
                id="notice-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Lab Internal Exam Dates"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="notice-body" className="block text-xs font-medium mb-1">
              Notice Content
            </label>
            <textarea
              id="notice-body"
              rows={3}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Write clear schedule details, instructions, and deadlines..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
          {statusMsg && (
            <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {statusMsg}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Publish Notice</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-600 dark:text-slate-400">
          Notice publishing is restricted to HOD and Administrator accounts. You are viewing circulars addressed to your role.
        </div>
      )}

      <div className="space-y-3">
        {visibleNotices.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
            No notices available for your role.
          </div>
        ) : (
          visibleNotices.map((notice) => (
            <article
              key={notice.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {notice.category} · Audience: {notice.audience} · Published{' '}
                    <span className="font-mono tabular-nums">{notice.createdAt}</span>
                  </div>
                  <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {notice.title}
                  </h4>
                </div>
                {canPublish && (
                  <button
                    type="button"
                    onClick={() => onDeleteNotice(notice.id)}
                    aria-label={`Delete notice ${notice.title}`}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {notice.body}
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                Issued by {notice.authorName}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
};

interface ReportsViewProps {
  state: DmsState;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ state }) => {
  const [sectionFilter, setSectionFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [onlyBelow75, setOnlyBelow75] = useState(false);

  const reportRows = useMemo(() => {
    const rows = buildAttendanceReportRows(state, sectionFilter, courseFilter);
    return onlyBelow75 ? rows.filter((r) => r.statusLabel === 'Below 75%') : rows;
  }, [state, sectionFilter, courseFilter, onlyBelow75]);

  const below75Count = reportRows.filter((r) => r.statusLabel === 'Below 75%').length;
  const avgPct =
    reportRows.length > 0
      ? Math.round(reportRows.reduce((acc, r) => acc + r.percentage, 0) / reportRows.length)
      : 100;

  const handleDownloadCsv = () => {
    const csv = generateAttendanceCsv(reportRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vvitu-cse-aiml-attendance-report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Enrollment Records
          </div>
          <div className="font-display text-2xl font-bold mt-2 tabular-nums">
            {reportRows.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Attendance
          </div>
          <div className="font-display text-2xl font-bold mt-2 tabular-nums">{avgPct}%</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Below 75% Threshold
          </div>
          <div className="font-display text-2xl font-bold mt-2 tabular-nums text-rose-600 dark:text-rose-400">
            {below75Count}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="rep-section" className="sr-only">
              Filter by section
            </label>
            <select
              id="rep-section"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              <option value="all">All Sections</option>
              {state.sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rep-course" className="sr-only">
              Filter by course
            </label>
            <select
              id="rep-course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              <option value="all">All Courses</option>
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.title}
                </option>
              ))}
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyBelow75}
              onChange={(e) => setOnlyBelow75(e.target.checked)}
              className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
            />
            <span>Show &lt; 75% alerts only</span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4 text-right">Present / Total</th>
                <th className="py-3 px-4 text-right">Attendance %</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {reportRows.map((row) => (
                <tr
                  key={`${row.rollNumber}-${row.courseCode}`}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">{row.rollNumber}</td>
                  <td className="py-3 px-4 font-medium">{row.studentName}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{row.sectionName}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-xs mr-1.5">{row.courseCode}</span>
                    <span>{row.courseTitle}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {row.presentCount} / {row.totalClasses}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                    {row.totalClasses === 0 ? '—' : `${row.percentage}%`}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold">
                    {row.totalClasses === 0 ? (
                      <span className="text-slate-400 dark:text-slate-500 font-medium">
                        No sessions
                      </span>
                    ) : (
                      <span
                        className={
                          row.statusLabel === 'Below 75%'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {row.statusLabel}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
