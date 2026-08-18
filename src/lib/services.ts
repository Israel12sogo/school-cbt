import {
  execute,
  lastInsertId,
  queryAll,
  queryOne,
  shuffleArray,
  withTransaction,
} from "./db";
import type {
  Exam,
  ExamAnswer,
  ExamSession,
  ExamWithMeta,
  Question,
  QuestionForExam,
  ResultRecord,
} from "./types";

export async function listQuestions(subject?: string): Promise<Question[]> {
  if (subject) {
    return queryAll<Question>(
      "SELECT * FROM questions WHERE subject = ? ORDER BY id DESC",
      [subject]
    );
  }
  return queryAll<Question>("SELECT * FROM questions ORDER BY id DESC");
}

export async function getQuestion(id: number): Promise<Question | undefined> {
  return queryOne<Question>("SELECT * FROM questions WHERE id = ?", [id]);
}

export async function createQuestion(
  data: Omit<Question, "id" | "created_at">
) {
  const result = await execute(
    `INSERT INTO questions (subject, question_text, option_a, option_b, option_c, option_d, correct_option)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.subject,
      data.question_text,
      data.option_a,
      data.option_b,
      data.option_c,
      data.option_d,
      data.correct_option,
    ]
  );
  return lastInsertId(result);
}

export async function updateQuestion(
  id: number,
  data: Omit<Question, "id" | "created_at">
) {
  await execute(
    `UPDATE questions SET subject = ?, question_text = ?, option_a = ?, option_b = ?,
     option_c = ?, option_d = ?, correct_option = ? WHERE id = ?`,
    [
      data.subject,
      data.question_text,
      data.option_a,
      data.option_b,
      data.option_c,
      data.option_d,
      data.correct_option,
      id,
    ]
  );
}

export async function deleteQuestion(id: number) {
  await execute("DELETE FROM questions WHERE id = ?", [id]);
}

export async function listExams(): Promise<ExamWithMeta[]> {
  const exams = await queryAll<Exam>("SELECT * FROM exams ORDER BY id DESC");
  return Promise.all(
    exams.map(async (exam) => ({
      ...exam,
      available_questions: await countAvailableQuestions(exam),
    }))
  );
}

export async function getExam(id: number): Promise<Exam | undefined> {
  return queryOne<Exam>("SELECT * FROM exams WHERE id = ?", [id]);
}

export async function countAvailableQuestions(exam: Exam): Promise<number> {
  if (exam.subject) {
    const row = await queryOne<{ count: number }>(
      "SELECT COUNT(*) as count FROM questions WHERE subject = ?",
      [exam.subject]
    );
    return row?.count ?? 0;
  }
  const row = await queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM questions"
  );
  return row?.count ?? 0;
}

export async function createExam(
  data: Omit<Exam, "id" | "created_at" | "is_active"> & { is_active?: number }
) {
  const result = await execute(
    `INSERT INTO exams (title, description, duration_minutes, question_count, subject, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.description,
      data.duration_minutes,
      data.question_count,
      data.subject,
      data.is_active ?? 1,
    ]
  );
  return lastInsertId(result);
}

export async function updateExam(
  id: number,
  data: Omit<Exam, "id" | "created_at">
) {
  await execute(
    `UPDATE exams SET title = ?, description = ?, duration_minutes = ?, question_count = ?,
     subject = ?, is_active = ? WHERE id = ?`,
    [
      data.title,
      data.description,
      data.duration_minutes,
      data.question_count,
      data.subject,
      data.is_active,
      id,
    ]
  );
}

export async function deleteExam(id: number) {
  await execute("DELETE FROM exams WHERE id = ?", [id]);
}

export async function listActiveExamsForStudent(
  userId: number
): Promise<ExamWithMeta[]> {
  void userId;
  const exams = await queryAll<Exam>(
    "SELECT * FROM exams WHERE is_active = 1 ORDER BY title"
  );

  const withCounts = await Promise.all(
    exams.map(async (exam) => ({
      ...exam,
      available_questions: await countAvailableQuestions(exam),
    }))
  );

  return withCounts.filter(
    (exam) => exam.available_questions >= exam.question_count
  );
}

export async function getActiveInProgressSession(
  userId: number,
  examId: number
): Promise<ExamSession | undefined> {
  return queryOne<ExamSession>(
    `SELECT * FROM exam_sessions
     WHERE user_id = ? AND exam_id = ? AND status = 'in_progress'
     ORDER BY id DESC LIMIT 1`,
    [userId, examId]
  );
}

export async function startExamSession(
  userId: number,
  examId: number
): Promise<number> {
  const exam = await getExam(examId);
  if (!exam || !exam.is_active) {
    throw new Error("Exam not found or inactive");
  }

  const existing = await getActiveInProgressSession(userId, examId);
  if (existing) {
    return existing.id;
  }

  let questionQuery = "SELECT * FROM questions";
  const params: string[] = [];
  if (exam.subject) {
    questionQuery += " WHERE subject = ?";
    params.push(exam.subject);
  }

  const pool = await queryAll<Question>(questionQuery, params);
  if (pool.length < exam.question_count) {
    throw new Error("Not enough questions in the question bank");
  }

  const selected = shuffleArray(pool).slice(0, exam.question_count);

  return withTransaction(async () => {
    const sessionResult = await execute(
      `INSERT INTO exam_sessions (user_id, exam_id, total_questions, status)
       VALUES (?, ?, ?, 'in_progress')`,
      [userId, examId, selected.length]
    );

    const sessionId = lastInsertId(sessionResult);

    for (const [index, question] of selected.entries()) {
      await execute(
        `INSERT INTO exam_session_questions (session_id, question_id, order_index)
         VALUES (?, ?, ?)`,
        [sessionId, question.id, index + 1]
      );
      await execute(
        `INSERT INTO exam_answers (session_id, question_id, selected_option, is_correct)
         VALUES (?, ?, NULL, 0)`,
        [sessionId, question.id]
      );
    }

    return sessionId;
  });
}

export async function getSessionForUser(
  sessionId: number,
  userId: number
): Promise<ExamSession | undefined> {
  return queryOne<ExamSession>(
    "SELECT * FROM exam_sessions WHERE id = ? AND user_id = ?",
    [sessionId, userId]
  );
}

export async function getSessionQuestions(
  sessionId: number
): Promise<QuestionForExam[]> {
  return queryAll<QuestionForExam>(
    `SELECT q.id, esq.order_index, q.subject, q.question_text,
            q.option_a, q.option_b, q.option_c, q.option_d
     FROM exam_session_questions esq
     JOIN questions q ON q.id = esq.question_id
     WHERE esq.session_id = ?
     ORDER BY esq.order_index`,
    [sessionId]
  );
}

export async function saveAnswer(
  sessionId: number,
  questionId: number,
  selectedOption: "A" | "B" | "C" | "D"
) {
  const session = await queryOne<ExamSession>(
    "SELECT * FROM exam_sessions WHERE id = ?",
    [sessionId]
  );

  if (!session || session.status !== "in_progress") {
    throw new Error("Session is not active");
  }

  await execute(
    `UPDATE exam_answers SET selected_option = ?
     WHERE session_id = ? AND question_id = ?`,
    [selectedOption, sessionId, questionId]
  );
}

export async function submitSession(
  sessionId: number,
  userId: number,
  forceExpired = false
): Promise<{ score: number; total: number; percentage: number }> {
  return withTransaction(async () => {
    const session = await queryOne<ExamSession>(
      "SELECT * FROM exam_sessions WHERE id = ? AND user_id = ?",
      [sessionId, userId]
    );

    if (!session) {
      throw new Error("Session not found");
    }
    if (session.status !== "in_progress") {
      throw new Error("Session already submitted");
    }

    const exam = await getExam(session.exam_id);
    if (!exam) throw new Error("Exam not found");

    const startedAt = new Date(session.started_at + "Z").getTime();
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - startedAt) / 1000);
    const maxSeconds = exam.duration_minutes * 60;
    const isExpired = elapsedSeconds > maxSeconds;

    if (isExpired && !forceExpired) {
      throw new Error("Time expired");
    }

    const answers = await queryAll<ExamAnswer & { correct_option: string }>(
      `SELECT ea.*, q.correct_option
       FROM exam_answers ea
       JOIN questions q ON q.id = ea.question_id
       WHERE ea.session_id = ?`,
      [sessionId]
    );

    let score = 0;
    for (const answer of answers) {
      const isCorrect =
        answer.selected_option !== null &&
        answer.selected_option === answer.correct_option;
      if (isCorrect) score++;
      await execute("UPDATE exam_answers SET is_correct = ? WHERE id = ?", [
        isCorrect ? 1 : 0,
        answer.id,
      ]);
    }

    const timeTaken = Math.min(elapsedSeconds, maxSeconds);
    const status = isExpired || forceExpired ? "expired" : "submitted";

    await execute(
      `UPDATE exam_sessions SET submitted_at = datetime('now'), score = ?,
       time_taken_seconds = ?, status = ? WHERE id = ?`,
      [score, timeTaken, status, sessionId]
    );

    const total = session.total_questions;
    return {
      score,
      total,
      percentage: total > 0 ? Math.round((score / total) * 100) : 0,
    };
  });
}

export async function getStudentResults(
  userId: number
): Promise<ResultRecord[]> {
  return queryAll<ResultRecord>(
    `SELECT es.id as session_id, e.title as exam_title, es.score, es.total_questions,
            ROUND(CAST(es.score AS REAL) / es.total_questions * 100) as percentage,
            es.submitted_at, es.time_taken_seconds, es.status
     FROM exam_sessions es
     JOIN exams e ON e.id = es.exam_id
     WHERE es.user_id = ? AND es.status IN ('submitted', 'expired')
     ORDER BY es.submitted_at DESC`,
    [userId]
  );
}

export async function getAllResults(): Promise<ResultRecord[]> {
  return queryAll<ResultRecord>(
    `SELECT es.id as session_id, e.title as exam_title, es.score, es.total_questions,
            ROUND(CAST(es.score AS REAL) / es.total_questions * 100) as percentage,
            es.submitted_at, es.time_taken_seconds, es.status,
            u.full_name as student_name, u.username as student_username
     FROM exam_sessions es
     JOIN exams e ON e.id = es.exam_id
     JOIN users u ON u.id = es.user_id
     WHERE es.status IN ('submitted', 'expired')
     ORDER BY es.submitted_at DESC`
  );
}

export function getSessionRemainingSeconds(
  session: ExamSession,
  exam: Exam
): number {
  const startedAt = new Date(session.started_at + "Z").getTime();
  const elapsed = Math.floor((Date.now() - startedAt) / 1000);
  const total = exam.duration_minutes * 60;
  return Math.max(0, total - elapsed);
}

export async function listStudents() {
  return queryAll<{ id: number; username: string; full_name: string; created_at: string }>(
    "SELECT id, username, full_name, created_at FROM users WHERE role = 'student' ORDER BY full_name"
  );
}

export async function createStudent(
  username: string,
  passwordHash: string,
  fullName: string
) {
  const result = await execute(
    "INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, 'student', ?)",
    [username, passwordHash, fullName]
  );
  return lastInsertId(result);
}

export async function deleteStudent(id: number) {
  await execute("DELETE FROM users WHERE id = ? AND role = 'student'", [id]);
}

export async function getSubjects(): Promise<string[]> {
  const rows = await queryAll<{ subject: string }>(
    "SELECT DISTINCT subject FROM questions ORDER BY subject"
  );
  return rows.map((r) => r.subject);
}
