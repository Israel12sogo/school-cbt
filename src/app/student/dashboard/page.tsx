"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ExamWithMeta, ResultRecord } from "@/lib/types";
import { formatDate, scoreColor } from "@/lib/utils";

export default function StudentDashboard() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamWithMeta[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/student/dashboard")
      .then((r) => r.json())
      .then((data) => {
        setExams(data.exams || []);
        setResults(data.results || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function startExam(examId: number) {
    setStarting(examId);
    try {
      const res = await fetch("/api/student/exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/student/exam/${data.sessionId}`);
      } else {
        alert(data.error || "Could not start exam");
      }
    } finally {
      setStarting(null);
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="mt-1 text-slate-600">Select an exam to begin. Questions are randomized for each attempt.</p>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Available Examinations</h2>
        {exams.length === 0 ? (
          <div className="card text-center text-slate-500">No exams are currently available.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => (
              <div key={exam.id} className="card flex flex-col">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{exam.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{exam.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="badge bg-brand-50 text-brand-700">
                      {exam.duration_minutes} min
                    </span>
                    <span className="badge bg-slate-100 text-slate-700">
                      {exam.question_count} questions
                    </span>
                    {exam.subject && (
                      <span className="badge bg-purple-50 text-purple-700">{exam.subject}</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => startExam(exam.id)}
                  disabled={starting === exam.id}
                  className="btn-primary mt-4 w-full"
                >
                  {starting === exam.id ? "Starting..." : "Start Exam"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent Results</h2>
          <a href="/student/results" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all →
          </a>
        </div>
        {results.length === 0 ? (
          <div className="card text-center text-slate-500">No completed exams yet.</div>
        ) : (
          <div className="card overflow-hidden p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 font-medium text-slate-700">Exam</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Score</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.slice(0, 5).map((r) => (
                  <tr key={r.session_id}>
                    <td className="px-4 py-3 font-medium">{r.exam_title}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${scoreColor(r.percentage)}`}>
                        {r.score}/{r.total_questions} ({r.percentage}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(r.submitted_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
