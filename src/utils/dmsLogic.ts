import {
  AttendanceRecord,
  AttendanceStatus,
  DmsState,
  Enrollment,
  Notice,
  NoticeAudience,
  TimetableSlot,
  UserAccount,
  UserRole,
} from '../types/dms';

export interface AuthResult {
  ok: boolean;
  account?: UserAccount;
  error?: string;
}

export function authenticateUser(
  accounts: UserAccount[],
  username: string,
  password: string,
): AuthResult {
  const cleanUser = username.trim().toLowerCase();
  const cleanPass = password.trim();
  if (!cleanUser || !cleanPass) {
    return { ok: false, error: 'Please enter both username and password.' };
  }
  const match = accounts.find(
    (acc) => acc.username.toLowerCase() === cleanUser && acc.password === cleanPass,
  );
  if (!match) {
    return {
      ok: false,
      error: 'Invalid credentials. Check your username or password and try again.',
    };
  }
  return { ok: true, account: match };
}

export function canPublishNotice(role: UserRole): boolean {
  return role === 'hod' || role === 'admin';
}

export function canManageDirectory(role: UserRole): boolean {
  return role === 'admin';
}

export function canManageAcademics(role: UserRole): boolean {
  return role === 'admin' || role === 'hod';
}

export function canMarkAttendance(role: UserRole): boolean {
  return role === 'faculty' || role === 'hod' || role === 'admin';
}

export function filterVisibleNotices(notices: Notice[], role: UserRole): Notice[] {
  return notices
    .filter((notice) => {
      if (role === 'hod' || role === 'admin') return true;
      if (role === 'student') return notice.audience === 'All' || notice.audience === 'Students';
      if (role === 'faculty') return notice.audience === 'All' || notice.audience === 'Faculty';
      return false;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export interface AttendanceStats {
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  percentage: number;
  belowThreshold: boolean;
}

export function calculateEnrollmentAttendance(
  enrollmentId: string,
  records: AttendanceRecord[],
): AttendanceStats {
  const filtered = records.filter((r) => r.enrollmentId === enrollmentId);
  const totalClasses = filtered.length;
  const presentCount = filtered.filter((r) => r.status === 'Present').length;
  const absentCount = totalClasses - presentCount;
  const percentage = totalClasses === 0 ? 100 : Math.round((presentCount / totalClasses) * 100);
  return {
    totalClasses,
    presentCount,
    absentCount,
    percentage,
    belowThreshold: totalClasses > 0 && percentage < 75,
  };
}

export interface StudentCourseAttendanceSummary {
  offeringId: string;
  courseCode: string;
  courseTitle: string;
  facultyName: string;
  enrollmentId: string;
  stats: AttendanceStats;
}

export function calculateStudentAttendanceSummary(
  studentId: string,
  state: DmsState,
): {
  overall: AttendanceStats;
  courses: StudentCourseAttendanceSummary[];
} {
  const studentEnrollments = state.enrollments.filter((e) => e.studentId === studentId);
  const courses: StudentCourseAttendanceSummary[] = studentEnrollments.map((enr) => {
    const offering = state.offerings.find((o) => o.id === enr.offeringId);
    const course = state.courses.find((c) => c.id === offering?.courseId);
    const fac = state.faculty.find((f) => f.id === offering?.facultyId);
    const stats = calculateEnrollmentAttendance(enr.id, state.attendance);
    return {
      offeringId: enr.offeringId,
      courseCode: course?.code ?? 'N/A',
      courseTitle: course?.title ?? 'Unknown Course',
      facultyName: fac?.fullName ?? 'Unassigned',
      enrollmentId: enr.id,
      stats,
    };
  });

  const totalClasses = courses.reduce((acc, c) => acc + c.stats.totalClasses, 0);
  const presentCount = courses.reduce((acc, c) => acc + c.stats.presentCount, 0);
  const absentCount = totalClasses - presentCount;
  const percentage = totalClasses === 0 ? 100 : Math.round((presentCount / totalClasses) * 100);

  return {
    overall: {
      totalClasses,
      presentCount,
      absentCount,
      percentage,
      belowThreshold: totalClasses > 0 && percentage < 75,
    },
    courses,
  };
}

export interface AttendanceValidationResult {
  valid: boolean;
  error?: string;
}

export function validateAttendanceSubmission(
  offeringId: string,
  classDate: string,
  enrollments: Enrollment[],
  marks: Record<string, AttendanceStatus>,
): AttendanceValidationResult {
  if (!offeringId) {
    return { valid: false, error: 'Select a course offering before saving attendance.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(classDate)) {
    return { valid: false, error: 'Choose a valid class date (YYYY-MM-DD).' };
  }
  const offeringEnrollments = enrollments.filter((e) => e.offeringId === offeringId);
  if (offeringEnrollments.length === 0) {
    return { valid: false, error: 'No students are enrolled in this course offering.' };
  }
  const missing = offeringEnrollments.filter((e) => {
    const status = marks[e.id];
    return status !== 'Present' && status !== 'Absent';
  });
  if (missing.length > 0) {
    return {
      valid: false,
      error: `Mark Present or Absent for all ${offeringEnrollments.length} enrolled students (${missing.length} unmarked).`,
    };
  }
  return { valid: true };
}

export function upsertAttendanceBatch(
  existingRecords: AttendanceRecord[],
  offeringId: string,
  classDate: string,
  enrollments: Enrollment[],
  marks: Record<string, AttendanceStatus>,
  markedByFacultyId: string,
  nowIso = new Date().toISOString(),
): {
  records: AttendanceRecord[];
  updatedCount: number;
  insertedCount: number;
} {
  const targetEnrollments = enrollments.filter((e) => e.offeringId === offeringId);
  const nextRecords = [...existingRecords];
  let updatedCount = 0;
  let insertedCount = 0;

  for (const enr of targetEnrollments) {
    const status = marks[enr.id];
    if (!status) continue;
    const existingIdx = nextRecords.findIndex(
      (r) => r.enrollmentId === enr.id && r.classDate === classDate,
    );
    if (existingIdx >= 0) {
      nextRecords[existingIdx] = {
        ...nextRecords[existingIdx],
        status,
        markedByFacultyId,
        updatedAt: nowIso,
      };
      updatedCount += 1;
    } else {
      nextRecords.push({
        id: `att-${enr.id}-${classDate}`,
        enrollmentId: enr.id,
        classDate,
        status,
        markedByFacultyId,
        updatedAt: nowIso,
      });
      insertedCount += 1;
    }
  }

  return { records: nextRecords, updatedCount, insertedCount };
}

export interface TimetableConflict {
  hasConflict: boolean;
  reason?: string;
}

export function detectTimetableConflict(
  slots: TimetableSlot[],
  candidate: Omit<TimetableSlot, 'id'>,
  state: Pick<DmsState, 'offerings' | 'courses' | 'faculty' | 'sections'>,
  excludeSlotId?: string,
): TimetableConflict {
  const candidateOffering = state.offerings.find((o) => o.id === candidate.offeringId);
  if (!candidateOffering) {
    return { hasConflict: true, reason: 'Selected course offering does not exist.' };
  }

  const samePeriodSlots = slots.filter(
    (s) =>
      s.id !== excludeSlotId &&
      s.day === candidate.day &&
      s.periodIndex === candidate.periodIndex,
  );

  for (const slot of samePeriodSlots) {
    const slotOffering = state.offerings.find((o) => o.id === slot.offeringId);
    if (!slotOffering) continue;

    if (slotOffering.sectionId === candidateOffering.sectionId) {
      const sec = state.sections.find((x) => x.id === slotOffering.sectionId);
      const crs = state.courses.find((c) => c.id === slotOffering.courseId);
      return {
        hasConflict: true,
        reason: `Section ${sec?.name ?? ''} already has ${crs?.code ?? 'a class'} in ${candidate.day} Period ${candidate.periodIndex}.`,
      };
    }

    if (slotOffering.facultyId === candidateOffering.facultyId) {
      const fac = state.faculty.find((f) => f.id === slotOffering.facultyId);
      return {
        hasConflict: true,
        reason: `${fac?.fullName ?? 'Faculty'} is already scheduled for another section in ${candidate.day} Period ${candidate.periodIndex}.`,
      };
    }

    if (
      candidate.room.trim().toLowerCase() &&
      slot.room.trim().toLowerCase() === candidate.room.trim().toLowerCase()
    ) {
      return {
        hasConflict: true,
        reason: `Room ${candidate.room} is already occupied during ${candidate.day} Period ${candidate.periodIndex}.`,
      };
    }
  }

  return { hasConflict: false };
}

export interface AttendanceReportRow {
  rollNumber: string;
  studentName: string;
  sectionName: string;
  courseCode: string;
  courseTitle: string;
  presentCount: number;
  totalClasses: number;
  percentage: number;
  statusLabel: 'Nominal' | 'Below 75%';
}

export function buildAttendanceReportRows(
  state: DmsState,
  sectionFilter = 'all',
  courseFilter = 'all',
): AttendanceReportRow[] {
  const rows: AttendanceReportRow[] = [];

  for (const enr of state.enrollments) {
    const student = state.students.find((s) => s.id === enr.studentId);
    const offering = state.offerings.find((o) => o.id === enr.offeringId);
    if (!student || !offering) continue;

    if (sectionFilter !== 'all' && student.sectionId !== sectionFilter) continue;
    if (courseFilter !== 'all' && offering.courseId !== courseFilter) continue;

    const section = state.sections.find((sec) => sec.id === student.sectionId);
    const course = state.courses.find((c) => c.id === offering.courseId);
    const stats = calculateEnrollmentAttendance(enr.id, state.attendance);

    rows.push({
      rollNumber: student.rollNumber,
      studentName: student.fullName,
      sectionName: section?.name ?? 'N/A',
      courseCode: course?.code ?? 'N/A',
      courseTitle: course?.title ?? 'Unknown',
      presentCount: stats.presentCount,
      totalClasses: stats.totalClasses,
      percentage: stats.percentage,
      statusLabel: stats.belowThreshold ? 'Below 75%' : 'Nominal',
    });
  }

  return rows.sort((a, b) => {
    if (a.rollNumber !== b.rollNumber) return a.rollNumber.localeCompare(b.rollNumber);
    return a.courseCode.localeCompare(b.courseCode);
  });
}

export function generateAttendanceCsv(rows: AttendanceReportRow[]): string {
  const headers = [
    'Roll Number',
    'Student Name',
    'Section',
    'Course Code',
    'Course Title',
    'Present',
    'Total Classes',
    'Attendance %',
    'Status',
  ];
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.rollNumber,
        r.studentName,
        r.sectionName,
        r.courseCode,
        r.courseTitle,
        r.presentCount,
        r.totalClasses,
        `${r.percentage}%`,
        r.statusLabel,
      ]
        .map(escape)
        .join(','),
    ),
  ];
  return lines.join('\n');
}

export function isValidNoticePayload(
  title: string,
  body: string,
  audience: NoticeAudience,
): { valid: boolean; error?: string } {
  if (!title.trim() || title.trim().length < 4) {
    return { valid: false, error: 'Notice title must be at least 4 characters.' };
  }
  if (!body.trim() || body.trim().length < 10) {
    return { valid: false, error: 'Notice body must be at least 10 characters.' };
  }
  if (!['All', 'Students', 'Faculty'].includes(audience)) {
    return { valid: false, error: 'Select a valid target audience.' };
  }
  return { valid: true };
}
