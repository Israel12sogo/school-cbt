"use client";

import { useEffect, useState } from "react";
import type { ExamWithMeta } from "@/lib/types";

const emptyForm = {
  title: "",
  description: "",
  duration_minutes: 30,
  question_count: 5,
  subject: "",
  is_active: true,
};

export default function AdminExamsPage() {
  const [exams, setExams] = useState<ExamWithMeta[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  function loadExams() {
    fetch("/api/admin/exams")
      .then((r) => r.json())
      .then((data) => {
        setExams(data.exams || []);
        setSubjects(data.subjects || []);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadExams();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editingId ? `/api/admin/exams/${editingId}` : "/api/admin/exams";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        subject: form.subject || null,
      }),
    });

    if (res.ok) {
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      loadExams();
    } else {
      const data = await res.json();
      alert(data.error || "Failed to save");
    }
  }

  function startEdit(exam: ExamWithMeta) {
    setForm({
      title: exam.title,
      description: exam.description,
      duration_minutes: exam.duration_minutes,
      question_count: exam.question_count,
      subject: exam.subject || "",
      is_active: exam.is_active === 1,
    });
    setEditingId(exam.id);
    setShowForm(true);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this exam?")) return;
    await fetch(`/api/admin/exams/${id}`, { method: "DELETE" });
    loadExams();
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading exams...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exam Management</h1>
          <p className="mt-1 text-slate-600">Configure timed exams with random question selection.</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(true);
          }}
          className="btn-primary"
        >
          Create Exam
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold">{editingId ? "Edit Exam" : "New Exam"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Title</label>
              <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Description</label>
              <textarea className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Duration (minutes)</label>
              <input type="number" min={1} className="input-field" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: parseInt(e.target.value) })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Number of Questions</label>
              <input type="number" min={1} className="input-field" value={form.question_count} onChange={(e) => setForm({ ...form, question_count: parseInt(e.target.value) })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Subject Filter (optional)</label>
              <select className="input-field" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                <option value="">All subjects (mixed)</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                Active (visible to students)
              </label>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">{editingId ? "Update" : "Create"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {exams.map((exam) => (
          <div key={exam.id} className="card">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900">{exam.title}</h3>
                  <span className={`badge ${exam.is_active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {exam.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{exam.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="badge bg-brand-50 text-brand-700">{exam.duration_minutes} min</span>
                  <span className="badge bg-slate-100 text-slate-700">{exam.question_count} questions</span>
                  {exam.subject && <span className="badge bg-purple-50 text-purple-700">{exam.subject}</span>}
                  <span className="badge bg-amber-50 text-amber-700">{exam.available_questions} available</span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => startEdit(exam)} className="btn-secondary text-xs">Edit</button>
              <button onClick={() => handleDelete(exam.id)} className="btn-danger text-xs">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
