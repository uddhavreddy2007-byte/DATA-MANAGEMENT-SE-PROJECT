export type UserRole = 'student' | 'faculty' | 'hod' | 'admin';

export type AttendanceStatus = 'Present' | 'Absent';

export type NoticeAudience = 'All' | 'Students' | 'Faculty';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export interface Department {
  id: string;
  institution: string;
  code: string;
  name: string;
  academicYear: string;
  hodFacultyId: string;
}

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  displayName: string;
  email: string;
  linkedEntityId?: string; // Student ID or Faculty ID
}

export interface Program {
  id: string;
  code: string;
  name: string;
  degree: string;
  durationYears: number;
  departmentId: string;
}

export interface Section {
  id: string;
  name: string;
  semester: number;
  programId: string;
  advisorFacultyId: string;
  roomDefault: string;
}

export interface Student {
  id: string;
  rollNumber: string;
  fullName: string;
  email: string;
  phone: string;
  sectionId: string;
  semester: number;
  batch: string;
  status: 'Active' | 'On Leave';
}

export interface Faculty {
  id: string;
  employeeNumber: string;
  fullName: string;
  designation: string;
  specialization: string;
  email: string;
  phone: string;
  officeRoom: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  credits: number;
  semester: number;
  type: 'Core' | 'Lab' | 'Elective';
  programId: string;
}

export interface CourseOffering {
  id: string;
  courseId: string;
  sectionId: string;
  facultyId: string;
  academicYear: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  offeringId: string;
}

export interface TimetableSlot {
  id: string;
  offeringId: string;
  day: DayOfWeek;
  periodIndex: number; // 1 to 6
  startTime: string;
  endTime: string;
  room: string;
}

export interface AttendanceRecord {
  id: string;
  enrollmentId: string;
  classDate: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedByFacultyId: string;
  updatedAt: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  audience: NoticeAudience;
  category: 'Academic' | 'Examination' | 'Department' | 'Placement';
  authorName: string;
  authorRole: UserRole;
  createdAt: string; // ISO date or YYYY-MM-DD
}

export interface DmsState {
  department: Department;
  accounts: UserAccount[];
  programs: Program[];
  sections: Section[];
  students: Student[];
  faculty: Faculty[];
  courses: Course[];
  offerings: CourseOffering[];
  enrollments: Enrollment[];
  timetable: TimetableSlot[];
  attendance: AttendanceRecord[];
  notices: Notice[];
}

export type ActiveTab =
  | 'overview'
  | 'directory'
  | 'academics'
  | 'timetable'
  | 'attendance'
  | 'notices'
  | 'reports';
