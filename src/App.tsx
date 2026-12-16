import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { AcademicsView } from './components/AcademicsView';
import { AttendanceView } from './components/AttendanceView';
import { DirectoryView } from './components/DirectoryView';
import { LoginScreen } from './components/LoginScreen';
import { NoticesView, ReportsView } from './components/NoticesReportsView';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { SourceExportModal } from './components/SourceExportModal';
import { TimetableView } from './components/TimetableView';
import {
  ActiveTab,
  AttendanceStatus,
  Course,
  CourseOffering,
  DmsState,
  Faculty,
  Notice,
  Student,
  TimetableSlot,
  UserAccount,
} from './types/dms';
import {
  authenticateUser,
  detectTimetableConflict,
  upsertAttendanceBatch,
} from './utils/dmsLogic';
import {
  loadDmsState,
  loadSessionUserId,
  loadThemeMode,
  resetDmsState,
  saveDmsState,
  saveSessionUserId,
  saveThemeMode,
  ThemeMode,
} from './utils/storage';

const TAB_TITLES: Record<ActiveTab, string> = {
  overview: 'Overview',
  directory: 'Student & Faculty Directory',
  academics: 'Courses & Allocations',
  timetable: 'Weekly Timetable',
  attendance: 'Attendance Management',
  notices: 'Department Notices',
  reports: 'Attendance Reports',
};

export default function App() {
  const [state, setState] = useState<DmsState>(() => loadDmsState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const initial = loadDmsState();
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const requestedRole = params.get('role') || 'hod';
      return initial.accounts.find((a) => a.role === requestedRole) ?? initial.accounts[2] ?? null;
    }
    const savedId = loadSessionUserId();
    if (!savedId) return null;
    return initial.accounts.find((a) => a.id === savedId) ?? null;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sourceModalOpen, setSourceModalOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
  }, [theme]);

  useEffect(() => {
    saveDmsState(state);
  }, [state]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogin = (username: string, password: string) => {
    const res = authenticateUser(state.accounts, username, password);
    if (res.ok && res.account) {
      setCurrentUser(res.account);
      saveSessionUserId(res.account);
      setActiveTab('overview');
    }
    return res;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveSessionUserId(null);
    setActiveTab('overview');
  };

  const handleResetDemoData = () => {
    const fresh = resetDmsState();
    setState(fresh);
    if (currentUser) {
      const refreshed = fresh.accounts.find((a) => a.id === currentUser.id) ?? null;
      setCurrentUser(refreshed);
      saveSessionUserId(refreshed);
    }
  };

  // Directory CRUD
  const handleAddStudent = (payload: Omit<Student, 'id'>) => {
    const duplicate = state.students.some(
      (s) => s.rollNumber.toLowerCase() === payload.rollNumber.trim().toLowerCase(),
    );
    if (duplicate) {
      return { ok: false, error: `Roll number ${payload.rollNumber} already exists.` };
    }
    const newStudent: Student = {
      ...payload,
      id: `stu-${Date.now()}`,
      rollNumber: payload.rollNumber.trim().toUpperCase(),
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
    };
    const sectionOfferings = state.offerings.filter((o) => o.sectionId === newStudent.sectionId);
    const newEnrollments = sectionOfferings.map((o) => ({
      id: `enr-${newStudent.id}-${o.id}`,
      studentId: newStudent.id,
      offeringId: o.id,
    }));

    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      enrollments: [...prev.enrollments, ...newEnrollments],
    }));
    return { ok: true };
  };

  const handleUpdateStudent = (updated: Student) => {
    const duplicate = state.students.some(
      (s) =>
        s.id !== updated.id &&
        s.rollNumber.toLowerCase() === updated.rollNumber.trim().toLowerCase(),
    );
    if (duplicate) {
      return { ok: false, error: `Roll number ${updated.rollNumber} belongs to another student.` };
    }
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === updated.id ? updated : s)),
    }));
    return { ok: true };
  };

  const handleDeleteStudent = (studentId: string) => {
    setState((prev) => {
      const removedEnrollmentIds = new Set(
        prev.enrollments.filter((e) => e.studentId === studentId).map((e) => e.id),
      );
      return {
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
        enrollments: prev.enrollments.filter((e) => e.studentId !== studentId),
        attendance: prev.attendance.filter((a) => !removedEnrollmentIds.has(a.enrollmentId)),
      };
    });
  };

  const handleAddFaculty = (payload: Omit<Faculty, 'id'>) => {
    const duplicate = state.faculty.some(
      (f) => f.employeeNumber.toLowerCase() === payload.employeeNumber.trim().toLowerCase(),
    );
    if (duplicate) {
      return { ok: false, error: `Employee number ${payload.employeeNumber} already exists.` };
    }
    const newFac: Faculty = {
      ...payload,
      id: `fac-${Date.now()}`,
      employeeNumber: payload.employeeNumber.trim().toUpperCase(),
      fullName: payload.fullName.trim(),
    };
    setState((prev) => ({
      ...prev,
      faculty: [...prev.faculty, newFac],
    }));
    return { ok: true };
  };

  const handleUpdateFaculty = (updated: Faculty) => {
    const duplicate = state.faculty.some(
      (f) =>
        f.id !== updated.id &&
        f.employeeNumber.toLowerCase() === updated.employeeNumber.trim().toLowerCase(),
    );
    if (duplicate) {
      return { ok: false, error: `Employee number ${updated.employeeNumber} already exists.` };
    }
    setState((prev) => ({
      ...prev,
      faculty: prev.faculty.map((f) => (f.id === updated.id ? updated : f)),
    }));
    return { ok: true };
  };

  const handleDeleteFaculty = (facId: string) => {
    setState((prev) => ({
      ...prev,
      faculty: prev.faculty.filter((f) => f.id !== facId),
    }));
  };

  // Academics CRUD
  const handleAddCourse = (payload: Omit<Course, 'id'>) => {
    const duplicate = state.courses.some(
      (c) => c.code.toLowerCase() === payload.code.toLowerCase(),
    );
    if (duplicate) {
      return { ok: false, error: `Course code ${payload.code} already exists.` };
    }
    const newCourse: Course = { ...payload, id: `crs-${Date.now()}` };
    setState((prev) => ({ ...prev, courses: [...prev.courses, newCourse] }));
    return { ok: true };
  };

  const handleAddOffering = (payload: Omit<CourseOffering, 'id'>) => {
    const duplicate = state.offerings.some(
      (o) => o.courseId === payload.courseId && o.sectionId === payload.sectionId,
    );
    if (duplicate) {
      return { ok: false, error: 'This course is already allocated to the selected section.' };
    }
    const newOffering: CourseOffering = { ...payload, id: `off-${Date.now()}` };
    const sectionStudents = state.students.filter((s) => s.sectionId === payload.sectionId);
    const newEnrollments = sectionStudents.map((stu) => ({
      id: `enr-${stu.id}-${newOffering.id}`,
      studentId: stu.id,
      offeringId: newOffering.id,
    }));
    setState((prev) => ({
      ...prev,
      offerings: [...prev.offerings, newOffering],
      enrollments: [...prev.enrollments, ...newEnrollments],
    }));
    return { ok: true };
  };

  const handleDeleteOffering = (offeringId: string) => {
    setState((prev) => {
      const removedEnrollmentIds = new Set(
        prev.enrollments.filter((e) => e.offeringId === offeringId).map((e) => e.id),
      );
      return {
        ...prev,
        offerings: prev.offerings.filter((o) => o.id !== offeringId),
        enrollments: prev.enrollments.filter((e) => e.offeringId !== offeringId),
        timetable: prev.timetable.filter((t) => t.offeringId !== offeringId),
        attendance: prev.attendance.filter((a) => !removedEnrollmentIds.has(a.enrollmentId)),
      };
    });
  };

  // Timetable CRUD
  const handleAddTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    const conflict = detectTimetableConflict(state.timetable, slot, state);
    if (conflict.hasConflict) {
      return { ok: false, error: conflict.reason };
    }
    const newSlot: TimetableSlot = { ...slot, id: `tt-${Date.now()}` };
    setState((prev) => ({ ...prev, timetable: [...prev.timetable, newSlot] }));
    return { ok: true };
  };

  const handleDeleteTimetableSlot = (slotId: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.id !== slotId),
    }));
  };

  // Attendance Submission
  const handleSubmitAttendance = (
    offeringId: string,
    classDate: string,
    marks: Record<string, AttendanceStatus>,
    markedByFacultyId: string,
  ) => {
    const result = upsertAttendanceBatch(
      state.attendance,
      offeringId,
      classDate,
      state.enrollments,
      marks,
      markedByFacultyId,
    );
    setState((prev) => ({ ...prev, attendance: result.records }));
    return { updatedCount: result.updatedCount, insertedCount: result.insertedCount };
  };

  // Notices CRUD
  const handlePublishNotice = (notice: Omit<Notice, 'id' | 'createdAt'>) => {
    const newNotice: Notice = {
      ...notice,
      id: `not-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, notices: [newNotice, ...prev.notices] }));
  };

  const handleDeleteNotice = (noticeId: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== noticeId),
    }));
  };

  return (
    <>
      {!currentUser ? (
        <LoginScreen
          department={state.department}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogin={handleLogin}
          onResetDemoData={handleResetDemoData}
          onOpenSourceExport={() => setSourceModalOpen(true)}
        />
      ) : (
        <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
          <Sidebar
            account={currentUser}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onLogout={handleLogout}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onResetDemoData={handleResetDemoData}
            onOpenSourceExport={() => setSourceModalOpen(true)}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />

          <div className="flex-1 min-w-0 flex flex-col">
            <header className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation menu"
                  className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <Menu className="w-4 h-4" aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {state.department.institution} · {state.department.code}
                  </div>
                  <h1 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                    {TAB_TITLES[activeTab]}
                  </h1>
                </div>
              </div>

              <div className="text-right hidden sm:block shrink-0">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {currentUser.displayName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {currentUser.email}
                </div>
              </div>
            </header>

            <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
              {activeTab === 'overview' && (
                <OverviewView
                  state={state}
                  account={currentUser}
                  onNavigate={setActiveTab}
                />
              )}
              {activeTab === 'directory' && (
                <DirectoryView
                  state={state}
                  role={currentUser.role}
                  onAddStudent={handleAddStudent}
                  onUpdateStudent={handleUpdateStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onAddFaculty={handleAddFaculty}
                  onUpdateFaculty={handleUpdateFaculty}
                  onDeleteFaculty={handleDeleteFaculty}
                />
              )}
              {activeTab === 'academics' && (
                <AcademicsView
                  state={state}
                  role={currentUser.role}
                  onAddCourse={handleAddCourse}
                  onAddOffering={handleAddOffering}
                  onDeleteOffering={handleDeleteOffering}
                />
              )}
              {activeTab === 'timetable' && (
                <TimetableView
                  state={state}
                  account={currentUser}
                  onAddSlot={handleAddTimetableSlot}
                  onDeleteSlot={handleDeleteTimetableSlot}
                />
              )}
              {activeTab === 'attendance' && (
                <AttendanceView
                  state={state}
                  account={currentUser}
                  onSubmitAttendance={handleSubmitAttendance}
                />
              )}
              {activeTab === 'notices' && (
                <NoticesView
                  state={state}
                  account={currentUser}
                  onPublishNotice={handlePublishNotice}
                  onDeleteNotice={handleDeleteNotice}
                />
              )}
              {activeTab === 'reports' &&
                (currentUser.role === 'hod' || currentUser.role === 'admin' ? (
                  <ReportsView state={state} />
                ) : (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
                    Attendance summary reports are accessible to HOD and Administrator accounts.
                  </div>
                ))}
            </main>
          </div>
        </div>
      )}

      <SourceExportModal
        open={sourceModalOpen}
        onClose={() => setSourceModalOpen(false)}
        state={state}
      />
    </>
  );
}
