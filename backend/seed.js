// db/seed.js
// Populates the SQLite DB with sample data for demo purposes.
// Run with: npm run seed  (from the backend folder)
//
// NOTE: Passwords are stored in plain text here purely because this is a
// prototype/demo with hardcoded, non-sensitive sample credentials as
// requested. Do NOT do this in a real production system - use bcrypt
// password hashing and a proper auth flow instead.

const db = require("./database");

function clearAll() {
  db.exec(`
    DELETE FROM main_exam;
    DELETE FROM series_exam;
    DELETE FROM assignments;
    DELETE FROM attendance;
    DELETE FROM students;
    DELETE FROM faculty;
  `);
}

function seed() {
  clearAll();

  const insertStudent = db.prepare(`
    INSERT INTO students (username, password, name, roll_no, department, semester)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const s1 = insertStudent.run("student1", "student123", "Aarav Menon", "CCE21CS001", "Computer Science & Engineering", 3);
  const s2 = insertStudent.run("student2", "student123", "Diya Nair", "CCE21CS014", "Computer Science & Engineering", 3);

  const insertFaculty = db.prepare(`
    INSERT INTO faculty (username, password, name, department)
    VALUES (?, ?, ?, ?)
  `);
  insertFaculty.run("faculty1", "faculty123", "Dr. Rekha Suresh", "Computer Science & Engineering");

  const subjects = [
    "Data Structures & Algorithms",
    "Theory of Computation",
    "Digital Electronics",
    "Mathematics III (Probability & Statistics)",
    "Object Oriented Programming with Java",
    "Engineering Economics",
  ];

  const insertAttendance = db.prepare(`
    INSERT INTO attendance (student_id, subject, classes_held, classes_attended)
    VALUES (?, ?, ?, ?)
  `);

  const attendanceSeed = {
    [s1.lastInsertRowid]: [42, 44, 40, 38, 45, 41],
    [s2.lastInsertRowid]: [36, 44, 39, 30, 43, 44],
  };
  const heldSeed = [45, 46, 42, 40, 46, 46];

  for (const studentId of [s1.lastInsertRowid, s2.lastInsertRowid]) {
    subjects.forEach((subject, i) => {
      insertAttendance.run(studentId, subject, heldSeed[i], attendanceSeed[studentId][i]);
    });
  }

  const insertAssignment = db.prepare(`
    INSERT INTO assignments (student_id, subject, title, status, due_date, grade)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const assignmentsS1 = [
    ["Data Structures & Algorithms", "Assignment 1: Linked Lists", "graded", "2026-06-20", "A"],
    ["Data Structures & Algorithms", "Assignment 2: Trees & Graphs", "submitted", "2026-07-10", null],
    ["Theory of Computation", "Assignment 1: DFA/NFA Design", "graded", "2026-06-25", "B+"],
    ["Object Oriented Programming with Java", "Mini Project Proposal", "graded", "2026-07-01", "A"],
    ["Object Oriented Programming with Java", "Mini Project Abstract", "submitted", "2026-07-15", null],
    ["Digital Electronics", "Lab Record Submission", "pending", "2026-07-22", null],
  ];

  const assignmentsS2 = [
    ["Data Structures & Algorithms", "Assignment 1: Linked Lists", "graded", "2026-06-20", "A-"],
    ["Data Structures & Algorithms", "Assignment 2: Trees & Graphs", "pending", "2026-07-10", null],
    ["Theory of Computation", "Assignment 1: DFA/NFA Design", "submitted", "2026-06-25", null],
    ["Object Oriented Programming with Java", "Mini Project Proposal", "graded", "2026-07-01", "B+"],
    ["Engineering Economics", "Case Study: Market Structures", "graded", "2026-07-05", "A"],
    ["Digital Electronics", "Lab Record Submission", "pending", "2026-07-22", null],
  ];

  for (const row of assignmentsS1) insertAssignment.run(s1.lastInsertRowid, ...row);
  for (const row of assignmentsS2) insertAssignment.run(s2.lastInsertRowid, ...row);

  const insertSeries = db.prepare(`
    INSERT INTO series_exam (student_id, subject, marks, max_marks)
    VALUES (?, ?, ?, ?)
  `);
  const insertMain = db.prepare(`
    INSERT INTO main_exam (student_id, subject, marks, max_marks)
    VALUES (?, ?, ?, ?)
  `);

  const seriesS1 = [38, 33, 36, 30, 40, 35];
  const seriesS2 = [32, 35, 30, 28, 34, 31];
  const mainS1 = [78, 70, 74, 65, 82, 72];
  const mainS2 = [69, 73, 66, 60, 71, 68];

  subjects.forEach((subject, i) => {
    insertSeries.run(s1.lastInsertRowid, subject, seriesS1[i], 50);
    insertSeries.run(s2.lastInsertRowid, subject, seriesS2[i], 50);
    insertMain.run(s1.lastInsertRowid, subject, mainS1[i], 100);
    insertMain.run(s2.lastInsertRowid, subject, mainS2[i], 100);
  });

  console.log("Database seeded successfully.");
  console.log("Student logins: student1 / student123, student2 / student123");
  console.log("Faculty login:  faculty1 / faculty123");
}

seed();