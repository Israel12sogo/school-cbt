"use client";

import { useEffect, useState } from "react";
import type { ResultRecord } from "@/lib/types";
import { formatDate, formatDuration, scoreColor } from "@/lib/utils";

export default function AdminResultsPage() {
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/results")
      .then((r) => r.json())
      .then((data) => setResults(data.results || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading results...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">All Results</h1>
        <p className="mt-1 text-slate-600">{results.length} completed examination sessions</p>
      </div>

      {results.length === 0 ? (
        <div className="card text-center text-slate-500">No results yet.</div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 font-medium text-slate-700">Student</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Exam</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Score</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Percentage</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Time</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Submitted</th>
                  <th className="px-4 py-3 font-medium text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.session_id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{r.student_name}</p>
                      <p className="text-xs text-slate-500">{r.student_username}</p>
                    </td>
                    <td className="px-4 py-3">{r.exam_title}</td>
                    <td className="px-4 py-3">{r.score}/{r.total_questions}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${scoreColor(r.percentage)}`}>{r.percentage}%</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDuration(r.time_taken_seconds)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(r.submitted_at)}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
