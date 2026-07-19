import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import AttendanceChart from "../components/AttendanceChart.jsx";
import client, { getSession } from "../api/client.js";

const STATUS_STYLES = {
  submitted: "bg-blue-100 text-blue-700",
  pending: "bg-amber-100 text-amber-700",
  graded: "bg-green-100 text-green-700",
};

function ExamTable({ title, rows }) {
  return (
    <div className="bg-white rounded-xl shadow p-5">
      <h3 className="font-semibold text-slate-700 mb-3">{title}</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-slate-400 border-b">
            <th className="py-2">Subject</th>
            <th className="py-2 text-right">Marks</th>
            <th className="py-2 text-right">Max</th>
            <th className="py-2 text-right">%</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b last:border-0">
              <td className="py-2">{r.subject}</td>
              <td className="py-2 text-right">{r.marks}</td>
              <td className="py-2 text-right">{r.max_marks}</td>
              <td className="py-2 text-right font-medium">
                {Math.round((r.marks / r.max_marks) * 1000) / 10}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StudentDashboard() {
  const session = getSession();
  const [attendance, setAttendance] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState({ series: [], main: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAll() {
      try {
        const [attRes, asgRes, examRes] = await Promise.all([
          client.get("/student/attendance"),
          client.get("/student/assignments"),
          client.get("/student/exams"),
        ]);
        setAttendance(attRes.data);
        setAssignments(asgRes.data);
        setExams(examRes.data);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar title="Student Dashboard" userName={session?.user?.name} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {loading && <p className="text-slate-500">Loading your dashboard…</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && (
          <>
            {/* Attendance */}
            <section className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-700">Attendance</h2>
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-full ${
                    attendance.overallPercentage < 75
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  Overall: {attendance.overallPercentage}%
                </span>
              </div>
              <AttendanceChart subjects={attendance.subjects} />
              <table className="w-full text-sm mt-4">
                <thead>
                  <tr className="text-left text-slate-400 border-b">
                    <th className="py-2">Subject</th>
                    <th className="py-2 text-right">Held</th>
                    <th className="py-2 text-right">Attended</th>
                    <th className="py-2 text-right">%</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.subjects.map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2">{s.subject}</td>
                      <td className="py-2 text-right">{s.classes_held}</td>
                      <td className="py-2 text-right">{s.classes_attended}</td>
                      <td
                        className={`py-2 text-right font-medium ${
                          s.percentage < 75 ? "text-red-600" : "text-slate-700"
                        }`}
                      >
                        {s.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Assignments */}
            <section className="bg-white rounded-xl shadow p-5">
              <h2 className="text-lg font-semibold text-slate-700 mb-4">Assignments</h2>
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between border border-slate-100 rounded-lg p-3"
                  >
                    <div>
                      <p className="font-medium text-slate-700">{a.title}</p>
                      <p className="text-xs text-slate-400">
                        {a.subject} · Due {a.due_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-2 sm:mt-0">
                      {a.grade && <span className="text-sm font-semibold text-slate-600">Grade: {a.grade}</span>}
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${STATUS_STYLES[a.status]}`}
                      >
                        {a.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Exam marks */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ExamTable title="Series Exam Marks" rows={exams.series} />
              <ExamTable title="Main Exam Marks" rows={exams.main} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
