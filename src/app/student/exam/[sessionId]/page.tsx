"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ExamTimer from "@/components/ExamTimer";
import type { QuestionForExam } from "@/lib/types";

type OptionKey = "A" | "B" | "C" | "D";

interface ExamData {
  session: { id: number; status: string; total_questions: number };
  exam: { id: number; title: string; duration_minutes: number };
  questions: QuestionForExam[];
  remainingSeconds: number;
}

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [data, setData] = useState<ExamData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; percentage: number } | null>(null);

  useEffect(() => {
    fetch(`/api/student/exam/${sessionId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          alert(d.error);
          router.push("/student/dashboard");
          return;
        }
        setData(d);
      })
      .finally(() => setLoading(false));
  }, [sessionId, router]);

  const saveAnswer = useCallback(
    async (questionId: number, option: OptionKey) => {
      setAnswers((prev) => ({ ...prev, [questionId]: option }));
      await fetch(`/api/student/exam/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, selectedOption: option }),
      });
    },
    [sessionId]
  );

  const handleSubmit = useCallback(
    async (forceExpired = false) => {
      if (submitting || result) return;
      setSubmitting(true);
      try {
        const res = await fetch(`/api/student/exam/${sessionId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ forceExpired }),
        });
        const d = await res.json();
        if (res.ok) {
          setResult(d);
        } else if (res.status === 410) {
          const retry = await fetch(`/api/student/exam/${sessionId}/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ forceExpired: true }),
          });
          const retryData = await retry.json();
          if (retry.ok) setResult(retryData);
        }
      } finally {
        setSubmitting(false);
      }
    },
    [sessionId, submitting, result]
  );

  const handleExpire = useCallback(() => {
    handleSubmit(true);
  }, [handleSubmit]);

  if (loading || !data) {
    return <div className="py-12 text-center text-slate-500">Loading exam...</div>;
  }

  if (result) {
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="card text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl">
            ✓
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Exam Submitted</h1>
          <p className="mt-2 text-slate-600">{data.exam.title}</p>
          <div className="mt-6 rounded-xl bg-slate-50 py-6">
            <p className="text-4xl font-bold text-brand-600">{result.percentage}%</p>
            <p className="mt-1 text-slate-600">
              {result.score} out of {result.total} correct
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <button onClick={() => router.push("/student/results")} className="btn-primary flex-1">
              View Results
            </button>
            <button onClick={() => router.push("/student/dashboard")} className="btn-secondary flex-1">
              Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = data.questions[currentIndex];
  const options: { key: OptionKey; text: string }[] = [
    { key: "A", text: question.option_a },
    { key: "B", text: question.option_b },
    { key: "C", text: question.option_c },
    { key: "D", text: question.option_d },
  ];

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{data.exam.title}</h1>
          <p className="text-sm text-slate-600">
            Question {currentIndex + 1} of {data.questions.length}
          </p>
        </div>
        <ExamTimer initialSeconds={data.remainingSeconds} onExpire={handleExpire} />
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <div className="card">
            <span className="badge bg-brand-50 text-brand-700">{question.subject}</span>
            <h2 className="mt-4 text-lg font-medium leading-relaxed text-slate-900">
              {question.question_text}
            </h2>
            <div className="mt-6 space-y-3">
              {options.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => saveAnswer(question.id, opt.key)}
                  className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${
                    answers[question.id] === opt.key
                      ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20"
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      answers[question.id] === opt.key
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="pt-0.5 text-sm text-slate-800">{opt.text}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 flex justify-between">
              <button
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="btn-secondary"
              >
                Previous
              </button>
              {currentIndex < data.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="btn-primary"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? "Submitting..." : "Submit Exam"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="card h-fit">
          <h3 className="font-semibold text-slate-900">Question Navigator</h3>
          <p className="mt-1 text-xs text-slate-500">
            {answeredCount}/{data.questions.length} answered
          </p>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {data.questions.map((q, i) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-medium transition ${
                  i === currentIndex
                    ? "bg-brand-600 text-white"
                    : answers[q.id]
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="btn-primary mt-6 w-full"
          >
            {submitting ? "Submitting..." : "Submit Exam"}
          </button>
        </div>
      </div>
    </div>
  );
}
