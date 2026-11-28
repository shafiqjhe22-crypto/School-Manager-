# JMP School Management System — Database Design v2
প্রতিষ্ঠান: জয়নুল মেমোরিয়াল প্রি ক্যাডেট স্কুল
পরিকল্পিত প্রাথমিক ধারণক্ষমতা: ৫০০+ শিক্ষার্থী
শ্রেণি: ১ম–১২শ | একাধিক শাখা | বাংলা ও English

## 1. রোল নম্বর নীতি
- রোল নম্বর প্রতিটি শ্রেণি ও শাখার মধ্যে আলাদা হবে: A-01, A-02; B-01, B-02।
- Unique constraint / logical uniqueness: `academicYearId + classId + sectionId + rollNumber`।
- একই শ্রেণির A ও B শাখায় A-01 এবং B-01 বৈধ।
- একই শিক্ষাবর্ষ, শ্রেণি ও শাখায় একই রোল দ্বিতীয়বার দেওয়া যাবে না।
- Student ID স্থায়ী ও স্কুলজুড়ে ইউনিক হবে; যেমন `JMP-2026-0001`। শ্রেণি/শাখা বদলালেও Student ID বদলাবে না।
- নতুন ভর্তি বা শাখা পরিবর্তনের সময় transaction/server function দিয়ে পরবর্তী রোল বরাদ্দ করতে হবে। ক্লায়েন্টে শুধু গণনা করে রোল বরাদ্দ করা নিরাপদ নয়।

## 2. Firestore collections
- `schools/{schoolId}`: প্রতিষ্ঠানের নাম, ঠিকানা, EIIN (যদি থাকে), যোগাযোগ, settings
- `academicYears/{yearId}`: শিক্ষাবর্ষ, startDate, endDate, active
- `classes/{classId}`: নাম/ক্রম (১ম…দ্বাদশ), group applicability
- `sections/{sectionId}`: classId, name (A/B/C), capacity, active
- `students/{studentId}`: permanentId, nameBn, nameEn, DOB, gender, photo, guardianIds, contact, address, status
- `enrollments/{enrollmentId}`: studentId, academicYearId, classId, sectionId, rollNumber, admissionDate, status
- `guardians/{guardianId}`: নাম, মোবাইল, সম্পর্ক, address
- `teachers/{teacherId}`: employeeId, নাম, contact, subjects, employment status
- `users/{uid}`: authUid, role, linkedStudentId/teacherId, active, displayName
- `subjects/{subjectId}`: classId, subjectCode, nameBn/nameEn, compulsory/group
- `teacherAssignments/{assignmentId}`: teacherId, academicYearId, classId, sectionId, subjectId
- `attendanceSessions/{sessionId}`: date, academicYearId, classId, sectionId, takenBy
- `attendanceRecords/{recordId}`: sessionId, studentId, status (present/absent/late/leave), remarks
- `exams/{examId}`: academicYearId, name, type, startDate, endDate, classIds
- `marks/{markId}`: examId, studentId, subjectId, obtainedMarks, totalMarks, absent, enteredBy
- `gradingScales/{scaleId}`: grade, minPercent, maxPercent, gradePoint
- `routines/{routineId}`: academicYearId, classId, sectionId, dayOfWeek, period, subjectId, teacherId, startTime, endTime, room
- `feeStructures/{feeId}`: classId, feeType, amount, frequency, academicYearId
- `invoices/{invoiceId}`: studentId, enrollmentId, month, items, total, due, status
- `payments/{paymentId}`: invoiceId, studentId, amount, method, transactionRef, receivedBy, paidAt, receiptNo
- `notices/{noticeId}`: titleBn/titleEn, bodyBn/bodyEn, audience, publishedAt, publishedBy
- `homework/{homeworkId}`: classId, sectionId, subjectId, teacherId, dueDate, description
- `auditLogs/{logId}`: actorUid, action, entity, entityId, timestamp (append-only; restricted)

## 3. Essential data rules
- `students` holds the lifelong student identity. `enrollments` holds year-wise class, section and roll.
- A student can have one active enrollment per academic year. Validate this in trusted backend code.
- Attendance and marks must reference the enrollment/student and relevant academic year.
- Never store passwords in Firestore. Use Firebase Authentication.
- Use server timestamps for audit/payment timestamps.
- Keep guardian access limited to linked child records only.
- Teacher access limited to assigned classes/sections/subjects.
- Headmaster can view school-wide academic records; accountant can access fee modules only.
- Super Admin manages configuration and user roles.

## 4. Example enrollment document
```json
{
  "studentId": "JMP-2026-0001",
  "academicYearId": "2026",
  "classId": "class-06",
  "sectionId": "class-06-A",
  "rollNumber": "A-01",
  "admissionDate": "2026-01-10",
  "status": "active"
}
```

## 5. Firebase setup sequence
1. Create Firebase project and register Web App.
2. Enable Authentication (email/password or approved school login method).
3. Create Cloud Firestore in production mode.
4. Deploy `firestore.rules` and `firestore.indexes.json`.
5. Create first Super Admin through a trusted Admin SDK script/Cloud Function; never allow public self-assignment of admin role.
6. Deploy Cloud Functions for roll allocation, admission, payment receipt numbering, GPA calculation and audit logging.
7. Deploy frontend to Firebase Hosting with HTTPS.
8. Configure scheduled backups, restore tests, monitoring and least-privilege access.

## 6. Important production note
This package contains a data model and starter security rules, not a connected live database. Before real student data is entered, rules must be reviewed and tested against the final authentication and Cloud Functions implementation. Local prototype data is not cloud-synced.
