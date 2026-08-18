import bcrypt from "bcryptjs";
import { execute, lastInsertId, queryOne } from "./db";

export async function seedIfEmpty() {
  const row = await queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM users"
  );

  if (row && row.count > 0) return;

  const adminHash = await bcrypt.hash("admin123", 10);
  const studentHash = await bcrypt.hash("student123", 10);

  await execute(
    "INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)",
    ["admin", adminHash, "admin", "System Administrator"]
  );
  await execute(
    "INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)",
    ["student001", studentHash, "student", "Ada Okonkwo"]
  );
  await execute(
    "INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)",
    ["student002", studentHash, "student", "Chukwu Emeka"]
  );
  await execute(
    "INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)",
    ["student003", studentHash, "student", "Fatima Hassan"]
  );

  const questions = [
    ["Mathematics", "What is the value of 15 + 27?", "32", "42", "52", "62", "B"],
    ["Mathematics", "Solve for x: 2x + 6 = 18", "4", "6", "8", "12", "B"],
    ["Mathematics", "What is the square root of 144?", "10", "11", "12", "13", "C"],
    ["Mathematics", "Convert 0.75 to a fraction in lowest terms.", "1/2", "3/4", "2/3", "4/5", "B"],
    ["Mathematics", "What is the area of a rectangle 8cm by 5cm?", "13 cm²", "26 cm²", "40 cm²", "80 cm²", "C"],
    ["Mathematics", "Which number is a prime number?", "21", "29", "33", "39", "B"],
    ["Mathematics", "Simplify: 3(2x - 4) + 5", "6x - 7", "6x + 7", "6x - 12", "6x - 7", "A"],
    ["Mathematics", "What is 25% of 200?", "25", "50", "75", "100", "B"],
    ["English", "Choose the correct spelling:", "Recieve", "Receive", "Receve", "Receeve", "B"],
    ["English", "Which word is a noun?", "Quickly", "Happiness", "Run", "Beautiful", "B"],
    ["English", "Select the correct past tense of 'go':", "Goed", "Gone", "Went", "Go", "C"],
    ["English", "What is the synonym of 'begin'?", "End", "Start", "Stop", "Finish", "B"],
    ["English", "Identify the adverb:", "She runs quickly.", "She", "Runs", "Quickly", "C"],
    ["English", "Which sentence is correct?", "He don't like it.", "He doesn't like it.", "He doesn't likes it.", "He don't likes it.", "B"],
    ["English", "What is the plural of 'child'?", "Childs", "Childes", "Children", "Child", "C"],
    ["English", "Choose the antonym of 'ancient':", "Old", "Modern", "Historic", "Past", "B"],
    ["Basic Science", "What is the chemical symbol for water?", "O2", "H2O", "CO2", "NaCl", "B"],
    ["Basic Science", "Which organ pumps blood in the human body?", "Lungs", "Kidney", "Heart", "Liver", "C"],
    ["Basic Science", "Plants make food through:", "Respiration", "Photosynthesis", "Digestion", "Fermentation", "B"],
    ["Basic Science", "What gas do plants release during photosynthesis?", "Carbon dioxide", "Nitrogen", "Oxygen", "Hydrogen", "C"],
    ["Basic Science", "Which state of matter has a fixed shape and volume?", "Solid", "Liquid", "Gas", "Plasma", "A"],
    ["Basic Science", "The boiling point of water at sea level is:", "50°C", "100°C", "150°C", "200°C", "B"],
    ["Basic Science", "Which planet is closest to the Sun?", "Venus", "Earth", "Mercury", "Mars", "C"],
    ["Basic Science", "Sound travels fastest through:", "Air", "Water", "Steel", "Vacuum", "C"],
    ["Basic Science", "What type of energy is stored in a battery?", "Kinetic", "Chemical", "Nuclear", "Thermal", "B"],
    ["Basic Science", "The human skeleton provides:", "Digestion", "Support and protection", "Breathing", "Blood circulation", "B"],
  ] as const;

  for (const q of questions) {
    await execute(
      `INSERT INTO questions (subject, question_text, option_a, option_b, option_c, option_d, correct_option)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [q[0], q[1], q[2], q[3], q[4], q[5], q[6]]
    );
  }

  await execute(
    `INSERT INTO exams (title, description, duration_minutes, question_count, subject, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      "Mathematics Assessment",
      "Basic mathematics aptitude test covering arithmetic and algebra.",
      30,
      5,
      "Mathematics",
      1,
    ]
  );
  await execute(
    `INSERT INTO exams (title, description, duration_minutes, question_count, subject, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      "English Language Test",
      "Grammar, vocabulary, and comprehension skills evaluation.",
      25,
      5,
      "English",
      1,
    ]
  );
  await execute(
    `INSERT INTO exams (title, description, duration_minutes, question_count, subject, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      "Basic Science Quiz",
      "General science knowledge for junior secondary students.",
      20,
      5,
      "Basic Science",
      1,
    ]
  );
  await execute(
    `INSERT INTO exams (title, description, duration_minutes, question_count, subject, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      "Mixed General Test",
      "Random questions drawn from all available subjects.",
      45,
      10,
      null,
      1,
    ]
  );
}
