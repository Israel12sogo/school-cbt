export type UserRole = "admin" | "student";

export interface User {
  id: number;
  username: string;
  password_hash: string;
  role: UserRole;
  full_name: string;
  created_at: string;
}

export interface Question {
  id: number;
  subject: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  created_at: string;
}

export interface Exam {
  id: number;
  title: string;
  description: string;
  duration_minutes: number;
  question_count: number;
  subject: string | null;
  is_active: number;
  created_at: string;
}

export type SessionStatus = "in_progress" | "submitted" | "expired";

export interface ExamSession {
  id: number;
  user_id: number;
  exam_id: number;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  total_questions: number;
  time_taken_seconds: number | null;
  status: SessionStatus;
}

export interface ExamSessionQuestion {
  id: number;
  session_id: number;
  question_id: number;
  order_index: number;
}

export interface ExamAnswer {
  id: number;
  session_id: number;
  question_id: number;
  selected_option: "A" | "B" | "C" | "D" | null;
  is_correct: number;
}

export interface SafeUser {
  id: number;
  username: string;
  role: UserRole;
  full_name: string;
}

export interface QuestionForExam {
  id: number;
  order_index: number;
  subject: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}

export interface ExamWithMeta extends Exam {
  available_questions?: number;
}

export interface ResultRecord {
  session_id: number;
  exam_title: string;
  score: number;
  total_questions: number;
  percentage: number;
  submitted_at: string;
  time_taken_seconds: number;
  status: SessionStatus;
  student_name?: string;
  student_username?: string;
}
