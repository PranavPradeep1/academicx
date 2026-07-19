import React, { useState } from "react";
import { jsPDF } from "jspdf";
import Navbar from "../components/Navbar.jsx";
import client, { getSession } from "../api/client.js";

export default function FacultyDashboard() {
  const session = getSession();
  const [syllabus, setSyllabus] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [numQuestions, setNumQuestions] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paper, setPaper] = useState("");

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setPaper("");

    if (!syllabus.trim()) {
      setError("Please paste or upload syllabus text first.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await client.post("/faculty/generate-questions", {
        syllabus,
        difficulty,
        numQuestions,
      });
      setPaper(data.questionPaper);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate question paper.");
    } finally {
      setLoading(false);
    }
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => setSyllabus(evt.target.result);
    reader.readAsText(file);
  }

  function handleDownloadPdf() {
    if (!paper) return;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const usableWidth = pageWidth - margin * 2;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Question Paper", margin, margin);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Difficulty: ${difficulty}    Questions: ${numQuestions}`, margin, margin + 18);

    doc.setFontSize(11);
    const lines = doc.splitTextToSize(paper, usableWidth);

    let y = margin + 44;
    const lineHeight = 16;

    lines.forEach((line) => {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });

    doc.save("AcademicX-Question-Paper.pdf");
  }

  return (
    <div className="min-h-screen">
      <Navbar title="Faculty - AI Question Paper Generator" userName={session?.user?.name} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input form */}
        <section className="bg-white rounded-xl shadow p-5 h-fit">
          <h2 className="text-lg font-semibold text-slate-700 mb-4">Generate a Question Paper</h2>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                Syllabus text
              </label>
              <textarea
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                rows={10}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Paste the syllabus / unit content here..."
              />
              <div className="flex items-center gap-2 mt-2">
                <label className="text-xs text-slate-500">or upload a .txt file:</label>
                <input type="file" accept=".txt,.md" onChange={handleFileUpload} className="text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Number of questions
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-60"
            >
              {loading ? "Generating…" : "Generate"}
            </button>
          </form>
        </section>

        {/* Output */}
        <section className="bg-white rounded-xl shadow p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-700">Generated Question Paper</h2>
            {paper && (
              <button
                onClick={handleDownloadPdf}
                className="text-sm px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition"
              >
                Download as PDF
              </button>
            )}
          </div>

          {!paper && !loading && (
            <p className="text-sm text-slate-400">
              Your generated question paper will appear here once you click Generate.
            </p>
          )}
          {loading && <p className="text-sm text-slate-400">Contacting AI model, please wait…</p>}

          {paper && (
            <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans bg-slate-50 rounded-lg p-4 border border-slate-100 overflow-y-auto max-h-[600px]">
              {paper}
            </pre>
          )}
        </section>
      </main>
    </div>
  );
}
