import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { DmsState, Faculty, Student, UserRole } from '../types/dms';
import { canManageDirectory } from '../utils/dmsLogic';

interface DirectoryViewProps {
  state: DmsState;
  role: UserRole;
  onAddStudent: (student: Omit<Student, 'id'>) => { ok: boolean; error?: string };
  onUpdateStudent: (student: Student) => { ok: boolean; error?: string };
  onDeleteStudent: (studentId: string) => void;
  onAddFaculty: (fac: Omit<Faculty, 'id'>) => { ok: boolean; error?: string };
  onUpdateFaculty: (fac: Faculty) => { ok: boolean; error?: string };
  onDeleteFaculty: (facId: string) => void;
}

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  state,
  role,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
}) => {
  const canEdit = canManageDirectory(role);
  const [directoryTab, setDirectoryTab] = useState<'students' | 'faculty'>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('all');

  // Student Modal State
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [stuForm, setStuForm] = useState<Omit<Student, 'id'>>({
    rollNumber: '',
    fullName: '',
    email: '',
    phone: '',
    sectionId: state.sections[0]?.id ?? '',
    semester: 5,
    batch: '2024–28',
    status: 'Active',
  });
  const [formError, setFormError] = useState<string | null>(null);

  // Faculty Modal State
  const [facultyModalOpen, setFacultyModalOpen] = useState(false);
  const [editingFacultyId, setEditingFacultyId] = useState<string | null>(null);
  const [facForm, setFacForm] = useState<Omit<Faculty, 'id'>>({
    employeeNumber: '',
    fullName: '',
    designation: 'Assistant Professor',
    specialization: '',
    email: '',
    phone: '',
    officeRoom: '',
  });

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.students.filter((s) => {
      if (sectionFilter !== 'all' && s.sectionId !== sectionFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [state.students, searchQuery, sectionFilter]);

  const filteredFaculty = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.faculty.filter((f) => {
      if (!q) return true;
      return (
        f.fullName.toLowerCase().includes(q) ||
        f.employeeNumber.toLowerCase().includes(q) ||
        f.specialization.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q)
      );
    });
  }, [state.faculty, searchQuery]);

  const openAddStudent = () => {
    setEditingStudentId(null);
    setStuForm({
      rollNumber: '',
      fullName: '',
      email: '',
      phone: '',
      sectionId: state.sections[0]?.id ?? '',
      semester: 5,
      batch: '2024–28',
      status: 'Active',
    });
    setFormError(null);
    setStudentModalOpen(true);
  };

  const openEditStudent = (s: Student) => {
    setEditingStudentId(s.id);
    setStuForm({
      rollNumber: s.rollNumber,
      fullName: s.fullName,
      email: s.email,
      phone: s.phone,
      sectionId: s.sectionId,
      semester: s.semester,
      batch: s.batch,
      status: s.status,
    });
    setFormError(null);
    setStudentModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuForm.rollNumber.trim() || !stuForm.fullName.trim() || !stuForm.email.trim()) {
      setFormError('Roll number, full name, and email are required.');
      return;
    }
    const result = editingStudentId
      ? onUpdateStudent({ id: editingStudentId, ...stuForm })
      : onAddStudent(stuForm);
    if (!result.ok) {
      setFormError(result.error ?? 'Could not save student.');
      return;
    }
    setStudentModalOpen(false);
  };

  const openAddFaculty = () => {
    setEditingFacultyId(null);
    setFacForm({
      employeeNumber: '',
      fullName: '',
      designation: 'Assistant Professor',
      specialization: '',
      email: '',
      phone: '',
      officeRoom: '',
    });
    setFormError(null);
    setFacultyModalOpen(true);
  };

  const openEditFaculty = (f: Faculty) => {
    setEditingFacultyId(f.id);
    setFacForm({
      employeeNumber: f.employeeNumber,
      fullName: f.fullName,
      designation: f.designation,
      specialization: f.specialization,
      email: f.email,
      phone: f.phone,
      officeRoom: f.officeRoom,
    });
    setFormError(null);
    setFacultyModalOpen(true);
  };

  const handleSaveFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facForm.employeeNumber.trim() || !facForm.fullName.trim() || !facForm.email.trim()) {
      setFormError('Employee number, full name, and email are required.');
      return;
    }
    const result = editingFacultyId
      ? onUpdateFaculty({ id: editingFacultyId, ...facForm })
      : onAddFaculty(facForm);
    if (!result.ok) {
      setFormError(result.error ?? 'Could not save faculty member.');
      return;
    }
    setFacultyModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Directory category"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={directoryTab === 'students'}
            onClick={() => setDirectoryTab('students')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              directoryTab === 'students'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Students ({state.students.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={directoryTab === 'faculty'}
            onClick={() => setDirectoryTab('faculty')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              directoryTab === 'faculty'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Faculty ({state.faculty.length})
          </button>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={directoryTab === 'students' ? openAddStudent : openAddFaculty}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{directoryTab === 'students' ? 'Add Student' : 'Add Faculty'}</span>
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="directory-search" className="sr-only">
            Search directory
          </label>
          <input
            id="directory-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              directoryTab === 'students'
                ? 'Search by roll number, student name, or email...'
                : 'Search by employee ID, faculty name, or specialization...'
            }
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-emerald-500"
          />
        </div>

        {directoryTab === 'students' && (
          <div>
            <label htmlFor="section-filter" className="sr-only">
              Filter by section
            </label>
            <select
              id="section-filter"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="all">All Sections</option>
              {state.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {directoryTab === 'students' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {filteredStudents.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                No matching student records found.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try clearing your search query or switching sections.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Roll Number</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Section</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Status</th>
                    {canEdit && <th className="py-3 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {filteredStudents.map((stu) => {
                    const sec = state.sections.find((s) => s.id === stu.sectionId);
                    return (
                      <tr
                        key={stu.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-xs font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                          {stu.rollNumber}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {stu.fullName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Batch {stu.batch} · Sem {stu.semester}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {sec?.name ?? 'Unassigned'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-slate-700 dark:text-slate-300">{stu.email}</div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {stu.phone}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-medium ${
                              stu.status === 'Active'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {stu.status}
                          </span>
                        </td>
                        {canEdit && (
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditStudent(stu)}
                                aria-label={`Edit ${stu.fullName}`}
                                className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Pencil className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteStudent(stu.id)}
                                aria-label={`Delete ${stu.fullName}`}
                                className="p-1.5 rounded text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {filteredFaculty.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                No matching faculty records found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Employee ID</th>
                    <th className="py-3 px-4">Faculty Member</th>
                    <th className="py-3 px-4">Specialization</th>
                    <th className="py-3 px-4">Office &amp; Contact</th>
                    {canEdit && <th className="py-3 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {filteredFaculty.map((fac) => (
                    <tr
                      key={fac.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {fac.employeeNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {fac.fullName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {fac.designation}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                        {fac.specialization}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          {fac.officeRoom} · {fac.email}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {fac.phone}
                        </div>
                      </td>
                      {canEdit && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditFaculty(fac)}
                              aria-label={`Edit ${fac.fullName}`}
                              className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteFaculty(fac.id)}
                              aria-label={`Delete ${fac.fullName}`}
                              className="p-1.5 rounded text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {studentModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="student-modal-title" className="font-display text-lg font-semibold">
                {editingStudentId ? 'Edit Student Record' : 'Add New Student'}
              </h3>
              <button
                type="button"
                onClick={() => setStudentModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveStudent} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="stu-roll" className="block text-xs font-medium mb-1">
                    Roll Number
                  </label>
                  <input
                    id="stu-roll"
                    type="text"
                    value={stuForm.rollNumber}
                    onChange={(e) => setStuForm({ ...stuForm, rollNumber: e.target.value })}
                    placeholder="24BQ1A4209"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="stu-name" className="block text-xs font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    id="stu-name"
                    type="text"
                    value={stuForm.fullName}
                    onChange={(e) => setStuForm({ ...stuForm, fullName: e.target.value })}
                    placeholder="Student full name"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="stu-email" className="block text-xs font-medium mb-1">
                    Email
                  </label>
                  <input
                    id="stu-email"
                    type="email"
                    value={stuForm.email}
                    onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })}
                    placeholder="rollno@vvitu.edu.in"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="stu-phone" className="block text-xs font-medium mb-1">
                    Phone
                  </label>
                  <input
                    id="stu-phone"
                    type="text"
                    value={stuForm.phone}
                    onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })}
                    placeholder="+91 90001 00000"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="stu-sec" className="block text-xs font-medium mb-1">
                    Section
                  </label>
                  <select
                    id="stu-sec"
                    value={stuForm.sectionId}
                    onChange={(e) => setStuForm({ ...stuForm, sectionId: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    {state.sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="stu-sem" className="block text-xs font-medium mb-1">
                    Semester
                  </label>
                  <input
                    id="stu-sem"
                    type="number"
                    min={1}
                    max={8}
                    value={stuForm.semester}
                    onChange={(e) => setStuForm({ ...stuForm, semester: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="stu-status" className="block text-xs font-medium mb-1">
                    Status
                  </label>
                  <select
                    id="stu-status"
                    value={stuForm.status}
                    onChange={(e) =>
                      setStuForm({ ...stuForm, status: e.target.value as 'Active' | 'On Leave' })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white"
                >
                  {editingStudentId ? 'Save Changes' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {facultyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="faculty-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="faculty-modal-title" className="font-display text-lg font-semibold">
                {editingFacultyId ? 'Edit Faculty Record' : 'Add New Faculty'}
              </h3>
              <button
                type="button"
                onClick={() => setFacultyModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveFaculty} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="fac-emp" className="block text-xs font-medium mb-1">
                    Employee Number
                  </label>
                  <input
                    id="fac-emp"
                    type="text"
                    value={facForm.employeeNumber}
                    onChange={(e) => setFacForm({ ...facForm, employeeNumber: e.target.value })}
                    placeholder="VVITU-FAC-115"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="fac-name" className="block text-xs font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    id="fac-name"
                    type="text"
                    value={facForm.fullName}
                    onChange={(e) => setFacForm({ ...facForm, fullName: e.target.value })}
                    placeholder="Prof. Name"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="fac-desig" className="block text-xs font-medium mb-1">
                    Designation
                  </label>
                  <input
                    id="fac-desig"
                    type="text"
                    value={facForm.designation}
                    onChange={(e) => setFacForm({ ...facForm, designation: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="fac-spec" className="block text-xs font-medium mb-1">
                    Specialization
                  </label>
                  <input
                    id="fac-spec"
                    type="text"
                    value={facForm.specialization}
                    onChange={(e) => setFacForm({ ...facForm, specialization: e.target.value })}
                    placeholder="AI / Systems / Vision"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="fac-email" className="block text-xs font-medium mb-1">
                    Email
                  </label>
                  <input
                    id="fac-email"
                    type="email"
                    value={facForm.email}
                    onChange={(e) => setFacForm({ ...facForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="fac-phone" className="block text-xs font-medium mb-1">
                    Phone
                  </label>
                  <input
                    id="fac-phone"
                    type="text"
                    value={facForm.phone}
                    onChange={(e) => setFacForm({ ...facForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="fac-office" className="block text-xs font-medium mb-1">
                    Office Room
                  </label>
                  <input
                    id="fac-office"
                    type="text"
                    value={facForm.officeRoom}
                    onChange={(e) => setFacForm({ ...facForm, officeRoom: e.target.value })}
                    placeholder="Block-C 315"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFacultyModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white"
                >
                  {editingFacultyId ? 'Save Changes' : 'Create Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
