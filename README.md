# VVITU CSE AIML — Department Management System

Academic Year: 2026–27  
Course: Software Engineering (VVITU, Department of CSE — AI & ML)

## Overview
A role-based Department Management System web application organizing student and faculty directories, programs, courses, sections, faculty course allocations, weekly timetables, attendance tracking, department notices, and attendance summary reports in a unified workspace.

## Demo Accounts
| Role | Username | Password | Scope |
| :--- | :--- | :--- | :--- |
| Student | `student` | `student123` | View own profile, enrolled courses, timetable, attendance %, and student/general notices |
| Faculty | `faculty` | `faculty123` | View assigned classes, record/update attendance by date, view directory and faculty notices |
| HOD | `hod` | `hod123` | Oversee department allocations, timetable, attendance thresholds, publish notices, export CSV reports |
| Administrator | `admin` | `admin123` | Full CRUD for students, faculty, courses, offerings, enrollments, timetable slots, and notices |

## Prototype Scope & Storage
Changes persist in the current browser via `localStorage` (`vvitu_dms_state_v1`). Use **Reset Demo Data** inside the workspace or login screen to restore the initial VVITU CSE AIML seed records.
