"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  questions: number;
  exams: number;
  students: number;
  results: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ questions: 0, exams: 0, students: 0, results: 0 });

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/questions").then((r) => r.json()),
      fetch("/api/admin/exams").then((r) => r.json()),
      fetch("/api/admin/students").then((r) => r.json()),
      fetch("/api/admin/results").then((r) => r.json()),
    ]).then(([q, e, s, r]) => {
      setStats({
        questions: q.questions?.length || 0,
        exams: e.exams?.length || 0,
        students: s.students?.length || 0,
        results: r.results?.length || 0,
      });
    });
  }, []);

  const cards = [
    { label: "Questions", value: stats.questions, href: "/admin/questions", color: "bg-blue-50 text-blue-700" },
    { label: "Exams", value: stats.exams, href: "/admin/exams", color: "bg-purple-50 text-purple-700" },
    { label: "Students", value: stats.students, href: "/admin/students", color: "bg-green-50 text-green-700" },
    { label: "Completed Tests", value: stats.results, href: "/admin/results", color: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-1 text-slate-600">Manage questions, exams, students, and view results.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="card transition hover:shadow-md">
            <p className="text-sm font-medium text-slate-600">{card.label}</p>
            <p className={`mt-2 text-3xl font-bold ${card.color.split(" ")[1]}`}>{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="font-semibold text-slate-900">Quick Actions</h2>
          <div className="mt-4 space-y-2">
            <Link href="/admin/questions" className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              + Add new question
            </Link>
            <Link href="/admin/exams" className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              + Create new exam
            </Link>
            <Link href="/admin/students" className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              + Register student
            </Link>
          </div>
        </div>
        <div className="card">
          <h2 className="font-semibold text-slate-900">System Features</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2"><span className="text-green-500">●</span> Timed examinations with auto-submit</li>
            <li className="flex items-center gap-2"><span className="text-green-500">●</span> Random question selection per session</li>
            <li className="flex items-center gap-2"><span className="text-green-500">●</span> Automatic scoring on submission</li>
            <li className="flex items-center gap-2"><span className="text-green-500">●</span> Full result history for students & admins</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
