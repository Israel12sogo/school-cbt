"use client";

import { useEffect, useState } from "react";
import type { Question } from "@/lib/types";

const emptyForm = {
  subject: "",
  question_text: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  correct_option: "A" as "A" | "B" | "C" | "D",
};

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  function loadQuestions() {
    fetch("/api/admin/questions")
      .then((r) => r.json())
      .then((data) => {
        setQuestions(data.questions || []);
        setSubjects(data.subjects || []);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadQuestions();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editingId ? `/api/admin/questions/${editingId}` : "/api/admin/questions";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      loadQuestions();
    } else {
      const data = await res.json();
      alert(data.error || "Failed to save");
    }
  }

  function startEdit(q: Question) {
    setForm({
      subject: q.subject,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
    });
    setEditingId(q.id);
    setShowForm(true);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this question?")) return;
    await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
    loadQuestions();
  }

  const filtered = filter
    ? questions.filter((q) => q.subject === filter)
    : questions;

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading questions...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Question Bank</h1>
          <p className="mt-1 text-slate-600">{questions.length} questions in the bank</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(true);
          }}
          className="btn-primary"
        >
          Add Question
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold">{editingId ? "Edit Question" : "New Question"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Subject</label>
              <input
                className="input-field"
                list="subjects"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
              />
              <datalist id="subjects">
                {subjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Correct Answer</label>
              <select
                className="input-field"
                value={form.correct_option}
                onChange={(e) => setForm({ ...form, correct_option: e.target.value as "A" | "B" | "C" | "D" })}
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Question</label>
            <textarea
              className="input-field min-h-[80px]"
              value={form.question_text}
              onChange={(e) => setForm({ ...form, question_text: e.target.value })}
              required
            />
          </div>
          {(["a", "b", "c", "d"] as const).map((letter) => (
            <div key={letter}>
              <label className="mb-1 block text-sm font-medium">Option {letter.toUpperCase()}</label>
              <input
                className="input-field"
                value={form[`option_${letter}`]}
                onChange={(e) => setForm({ ...form, [`option_${letter}`]: e.target.value })}
                required
              />
            </div>
          ))}
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              {editingId ? "Update" : "Create"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-3">
        <select className="input-field w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((q) => (
          <div key={q.id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="badge bg-brand-50 text-brand-700">{q.subject}</span>
                  <span className="text-xs text-slate-400">#{q.id}</span>
                </div>
                <p className="mt-2 font-medium text-slate-900">{q.question_text}</p>
                <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                  {(["A", "B", "C", "D"] as const).map((key) => {
                    const optKey = `option_${key.toLowerCase()}` as keyof Question;
                    const isCorrect = q.correct_option === key;
                    return (
                      <p key={key} className={isCorrect ? "font-semibold text-green-700" : "text-slate-600"}>
                        {key}. {q[optKey] as string} {isCorrect && "✓"}
                      </p>
                    );
                  })}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => startEdit(q)} className="btn-secondary text-xs">Edit</button>
                <button onClick={() => handleDelete(q.id)} className="btn-danger text-xs">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
