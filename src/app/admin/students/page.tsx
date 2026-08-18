"use client";

import { useEffect, useState } from "react";

interface Student {
  id: number;
  username: string;
  full_name: string;
  created_at: string;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState({ username: "", password: "", full_name: "" });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  function loadStudents() {
    fetch("/api/admin/students")
      .then((r) => r.json())
      .then((data) => setStudents(data.students || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadStudents();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm({ username: "", password: "", full_name: "" });
      setShowForm(false);
      loadStudents();
    } else {
      const data = await res.json();
      alert(data.error || "Failed to create student");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this student and their results?")) return;
    await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
    loadStudents();
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading students...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Management</h1>
          <p className="mt-1 text-slate-600">{students.length} registered students</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          Register Student
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold">New Student</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Full Name</label>
              <input className="input-field" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Username</label>
              <input className="input-field" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Password</label>
              <input type="password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-700">Name</th>
              <th className="px-4 py-3 font-medium text-slate-700">Username</th>
              <th className="px-4 py-3 font-medium text-slate-700">Registered</th>
              <th className="px-4 py-3 font-medium text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium">{s.full_name}</td>
                <td className="px-4 py-3 text-slate-600">{s.username}</td>
                <td className="px-4 py-3 text-slate-600">{new Date(s.created_at + "Z").toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(s.id)} className="btn-danger text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
