import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedData } from '../data/seedData';
import {
  authenticateUser,
  buildAttendanceReportRows,
  calculateStudentAttendanceSummary,
  canPublishNotice,
  detectTimetableConflict,
  filterVisibleNotices,
  generateAttendanceCsv,
  upsertAttendanceBatch,
  validateAttendanceSubmission,
} from './dmsLogic';

test('authenticateUser validates demo accounts and rejects wrong passwords', () => {
  const seed = createSeedData();
  const validFaculty = authenticateUser(seed.accounts, 'faculty', 'faculty123');
  assert.equal(validFaculty.ok, true);
  assert.equal(validFaculty.account?.role, 'faculty');

  const invalid = authenticateUser(seed.accounts, 'student', 'wrongpass');
  assert.equal(invalid.ok, false);
  assert.ok(invalid.error);

  const empty = authenticateUser(seed.accounts, '   ', '');
  assert.equal(empty.ok, false);
});

test('canPublishNotice enforces HOD and Admin privileges only', () => {
  assert.equal(canPublishNotice('student'), false);
  assert.equal(canPublishNotice('faculty'), false);
  assert.equal(canPublishNotice('hod'), true);
  assert.equal(canPublishNotice('admin'), true);
});

test('filterVisibleNotices restricts Faculty-only notices from Students', () => {
  const seed = createSeedData();
  const studentNotices = filterVisibleNotices(seed.notices, 'student');
  assert.equal(
    studentNotices.some((n) => n.audience === 'Faculty'),
    false,
  );
  assert.equal(
    studentNotices.some((n) => n.audience === 'Students'),
    true,
  );

  const hodNotices = filterVisibleNotices(seed.notices, 'hod');
  assert.equal(hodNotices.length, seed.notices.length);
});

test('validateAttendanceSubmission catches incomplete marks or invalid date', () => {
  const seed = createSeedData();
  const off1Enrollments = seed.enrollments.filter((e) => e.offeringId === 'off-1');

  const badDate = validateAttendanceSubmission('off-1', '', off1Enrollments, {});
  assert.equal(badDate.valid, false);

  const incomplete = validateAttendanceSubmission('off-1', '2026-12-16', off1Enrollments, {
    [off1Enrollments[0].id]: 'Present',
  });
  assert.equal(incomplete.valid, false);

  const completeMarks = Object.fromEntries(
    off1Enrollments.map((e) => [e.id, 'Present' as const]),
  );
  const ok = validateAttendanceSubmission('off-1', '2026-12-16', off1Enrollments, completeMarks);
  assert.equal(ok.valid, true);
});

test('upsertAttendanceBatch enforces unique (enrollmentId, classDate) on repeat submission', () => {
  const seed = createSeedData();
  const off1Enrollments = seed.enrollments.filter((e) => e.offeringId === 'off-1');

  const firstMarks = Object.fromEntries(
    off1Enrollments.map((e) => [e.id, 'Present' as const]),
  );
  const firstRun = upsertAttendanceBatch(
    seed.attendance,
    'off-1',
    '2026-12-16',
    seed.enrollments,
    firstMarks,
    'fac-2',
    '2026-12-16T09:30:00Z',
  );
  assert.equal(firstRun.insertedCount, off1Enrollments.length);
  assert.equal(firstRun.updatedCount, 0);

  // Repeat submission for the exact same offering and date should update in place, not duplicate
  const secondMarks = Object.fromEntries(
    off1Enrollments.map((e, idx) => [e.id, idx === 0 ? ('Absent' as const) : ('Present' as const)]),
  );
  const secondRun = upsertAttendanceBatch(
    firstRun.records,
    'off-1',
    '2026-12-16',
    seed.enrollments,
    secondMarks,
    'fac-2',
    '2026-12-16T10:00:00Z',
  );
  assert.equal(secondRun.insertedCount, 0);
  assert.equal(secondRun.updatedCount, off1Enrollments.length);
  assert.equal(secondRun.records.length, firstRun.records.length);

  const updatedFirstStudent = secondRun.records.find(
    (r) => r.enrollmentId === off1Enrollments[0].id && r.classDate === '2026-12-16',
  );
  assert.equal(updatedFirstStudent?.status, 'Absent');
});

test('calculateStudentAttendanceSummary computes course and overall percentages', () => {
  const seed = createSeedData();
  const summary = calculateStudentAttendanceSummary('stu-1', seed);
  assert.ok(summary.courses.length >= 3);
  assert.ok(summary.overall.totalClasses > 0);
  assert.equal(
    summary.overall.presentCount + summary.overall.absentCount,
    summary.overall.totalClasses,
  );
});

test('detectTimetableConflict detects section and faculty overlaps', () => {
  const seed = createSeedData();
  // off-1 is Section A, fac-2, already has Mon period 1
  const sectionConflict = detectTimetableConflict(
    seed.timetable,
    {
      offeringId: 'off-2', // Section A, fac-3
      day: 'Mon',
      periodIndex: 1,
      startTime: '09:00',
      endTime: '09:50',
      room: 'Block-C 305',
    },
    seed,
  );
  assert.equal(sectionConflict.hasConflict, true);

  // Free slot should have no conflict
  const freeSlot = detectTimetableConflict(
    seed.timetable,
    {
      offeringId: 'off-2',
      day: 'Sat',
      periodIndex: 2,
      startTime: '09:50',
      endTime: '10:40',
      room: 'Block-C 301',
    },
    seed,
  );
  assert.equal(freeSlot.hasConflict, false);
});

test('buildAttendanceReportRows and generateAttendanceCsv produce valid CSV output', () => {
  const seed = createSeedData();
  const rows = buildAttendanceReportRows(seed, 'sec-a', 'all');
  assert.ok(rows.length > 0);
  const csv = generateAttendanceCsv(rows);
  const lines = csv.split('\n');
  assert.equal(lines[0], 'Roll Number,Student Name,Section,Course Code,Course Title,Present,Total Classes,Attendance %,Status');
  assert.equal(lines.length, rows.length + 1);
});
