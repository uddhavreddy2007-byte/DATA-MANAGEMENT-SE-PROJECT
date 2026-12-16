# VVITU DMS — Verification & Testing Notes

| Test ID | Feature | Verification Steps |
| :--- | :--- | :--- |
| TC-01 | Authentication | Test valid credentials (`student/student123`, `faculty/faculty123`, `hod/hod123`, `admin/admin123`) and invalid password error feedback. |
| TC-02 | Directory Search & CRUD | Filter students/faculty by search query and section; Admin adds/edits/deletes a student with unique roll number validation. |
| TC-03 | Faculty Attendance Entry | Select assigned course offering and class date, mark Present/Absent for all enrolled students, save and verify confirmation. |
| TC-04 | Duplicate Attendance Prevention | Re-submit attendance for the same course offering and date; verify existing `(enrollmentId, classDate)` records update in place. |
| TC-05 | Student Attendance Summary | Sign in as `student`, open Attendance tab, verify updated course-wise percentage and session history. |
| TC-06 | HOD Notice Publishing | Sign in as `hod`, publish a new notice, verify immediate appearance on notice board and persistence across reload. |
| TC-07 | Role Access Restriction | Sign in as `student`, verify notice publishing and administrative CRUD controls are absent. |
| TC-08 | Theme & Responsive Layout | Toggle Light/Dark mode and verify contrast, persistence on reload, and mobile layout at `390x844`. |
