import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Course, CourseOffering, DmsState, UserRole } from '../types/dms';
import { canManageAcademics } from '../utils/dmsLogic';

interface AcademicsViewProps {
  state: DmsState;
  role: UserRole;
  onAddCourse: (course: Omit<Course, 'id'>) => { ok: boolean; error?: string };
  onAddOffering: (offering: Omit<CourseOffering, 'id'>) => { ok: boolean; error?: string };
  onDeleteOffering: (offeringId: string) => void;
}

export const AcademicsView: React.FC<AcademicsViewProps> = ({
  state,
  role,
  onAddCourse,
  onAddOffering,
  onDeleteOffering,
}) => {
  const canEdit = canManageAcademics(role);

  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCredits, setCourseCredits] = useState(3);
  const [courseType, setCourseType] = useState<'Core' | 'Lab' | 'Elective'>('Core');
  const [courseMessage, setCourseMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [allocCourseId, setAllocCourseId] = useState(state.courses[0]?.id ?? '');
  const [allocSectionId, setAllocSectionId] = useState(state.sections[0]?.id ?? '');
  const [allocFacultyId, setAllocFacultyId] = useState(state.faculty[0]?.id ?? '');
  const [allocMessage, setAllocMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseTitle.trim()) {
      setCourseMessage({ ok: false, text: 'Enter both course code and title.' });
      return;
    }
    const res = onAddCourse({
      code: courseCode.trim().toUpperCase(),
      title: courseTitle.trim(),
      credits: courseCredits,
      semester: 5,
      type: courseType,
      programId: state.programs[0]?.id ?? 'prog-btech-aiml',
    });
    if (!res.ok) {
      setCourseMessage({ ok: false, text: res.error ?? 'Could not add course.' });
      return;
    }
    setCourseCode('');
    setCourseTitle('');
    setCourseMessage({ ok: true, text: 'Course added to CSE AIML curriculum.' });
  };

  const handleCreateAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddOffering({
      courseId: allocCourseId,
      sectionId: allocSectionId,
      facultyId: allocFacultyId,
      academicYear: state.department.academicYear,
    });
    if (!res.ok) {
      setAllocMessage({ ok: false, text: res.error ?? 'Allocation already exists or is invalid.' });
      return;
    }
    setAllocMessage({ ok: true, text: 'Faculty allocation saved and section students enrolled.' });
  };

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.programs.map((prog) => (
          <div
            key={prog.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
          >
            <div className="text-xs font-mono text-emerald-800 dark:text-emerald-400">
              {prog.code} · {prog.durationYears} Years
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {prog.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {prog.degree} · {state.sections.filter((s) => s.programId === prog.id).length} active sections
            </p>
          </div>
        ))}
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Faculty Course Allocations &amp; Offerings
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Course offerings mapped to sections, assigned faculty, and enrolled learners.
            </p>
          </div>
        </div>

        {canEdit && (
          <form
            onSubmit={handleCreateAllocation}
            className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label htmlFor="alloc-course" className="block text-xs font-medium mb-1">
                Course
              </label>
              <select
                id="alloc-course"
                value={allocCourseId}
                onChange={(e) => setAllocCourseId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="alloc-section" className="block text-xs font-medium mb-1">
                Section
              </label>
              <select
                id="alloc-section"
                value={allocSectionId}
                onChange={(e) => setAllocSectionId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {state.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Sem {s.semester})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="alloc-faculty" className="block text-xs font-medium mb-1">
                Assigned Faculty
              </label>
              <select
                id="alloc-faculty"
                value={allocFacultyId}
                onChange={(e) => setAllocFacultyId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {state.faculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.fullName}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Allocate Course</span>
            </button>
          </form>
        )}
        {allocMessage && (
          <div
            role="status"
            className={`px-6 py-2.5 text-xs font-medium border-b border-slate-200 dark:border-slate-800 ${
              allocMessage.ok
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {allocMessage.text}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Assigned Faculty</th>
                <th className="py-3 px-4 text-right">Enrolled</th>
                {canEdit && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {state.offerings.map((off) => {
                const crs = state.courses.find((c) => c.id === off.courseId);
                const sec = state.sections.find((s) => s.id === off.sectionId);
                const fac = state.faculty.find((f) => f.id === off.facultyId);
                const enrolledCount = state.enrollments.filter((e) => e.offeringId === off.id).length;
                return (
                  <tr key={off.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100 mr-2">
                        {crs?.code}
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {crs?.title}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {sec?.name} · Sem {sec?.semester}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {fac?.fullName ?? 'Unassigned'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {enrolledCount}
                    </td>
                    {canEdit && (
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteOffering(off.id)}
                          aria-label={`Remove ${crs?.code} allocation for ${sec?.name}`}
                          className="p-1.5 rounded text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Course Master Catalog
          </h3>
        </div>

        {canEdit && (
          <form
            onSubmit={handleCreateCourse}
            className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label htmlFor="crs-code" className="block text-xs font-medium mb-1">
                Course Code
              </label>
              <input
                id="crs-code"
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="AI3108"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="crs-title" className="block text-xs font-medium mb-1">
                Course Title
              </label>
              <input
                id="crs-title"
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Reinforcement Learning"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="crs-credits" className="block text-xs font-medium mb-1">
                  Credits
                </label>
                <input
                  id="crs-credits"
                  type="number"
                  min={1}
                  max={6}
                  value={courseCredits}
                  onChange={(e) => setCourseCredits(Number(e.target.value) || 3)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="crs-type" className="block text-xs font-medium mb-1">
                  Type
                </label>
                <select
                  id="crs-type"
                  value={courseType}
                  onChange={(e) => setCourseType(e.target.value as 'Core' | 'Lab' | 'Elective')}
                  className="w-full px-2 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="Core">Core</option>
                  <option value="Elective">Elective</option>
                  <option value="Lab">Lab</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Course</span>
            </button>
          </form>
        )}
        {courseMessage && (
          <div
            role="status"
            className={`px-6 py-2.5 text-xs font-medium border-b border-slate-200 dark:border-slate-800 ${
              courseMessage.ok
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {courseMessage.text}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">Semester</th>
                <th className="py-3 px-4 text-right">Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {state.courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {course.code}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                    {course.title}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{course.type}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {course.semester}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {course.credits}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
