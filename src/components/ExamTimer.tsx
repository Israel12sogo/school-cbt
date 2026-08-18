"use client";

import { useEffect, useState } from "react";

interface ExamTimerProps {
  initialSeconds: number;
  onExpire: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function ExamTimer({ initialSeconds, onExpire }: ExamTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    setSeconds(initialSeconds);
    setExpired(false);
  }, [initialSeconds]);

  useEffect(() => {
    if (seconds <= 0) {
      if (!expired) {
        setExpired(true);
        onExpire();
      }
      return;
    }

    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, expired, onExpire]);

  const isLow = seconds <= 60 && seconds > 0;

  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-lg font-bold ${
        isLow
          ? "animate-pulse bg-red-100 text-red-700"
          : "bg-brand-50 text-brand-700"
      }`}
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {seconds <= 0 ? "00:00" : formatTime(seconds)}
    </div>
  );
}
