import { Router } from 'express';
import db from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

function verifyCourseOwnership(courseId, teacherId) {
  return db.prepare('SELECT id FROM courses WHERE id = ? AND teacher_id = ?').get(courseId, teacherId);
}

router.get('/:id', authenticate, (req, res) => {
  const quiz = db.prepare(`
    SELECT q.*, c.title as course_title
    FROM quizzes q
    JOIN courses c ON c.id = q.course_id
    WHERE q.id = ?
  `).get(req.params.id);

  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const questions = db.prepare(`
    SELECT id, question, options, order_index FROM quiz_questions
    WHERE quiz_id = ? ORDER BY order_index, id
  `).all(quiz.id);

  const parsedQuestions = questions.map((q) => ({
    ...q,
    options: JSON.parse(q.options),
  }));

  if (req.user.role === 'student') {
    return res.json({
      ...quiz,
      questions: parsedQuestions.map(({ id, question, options, order_index }) => ({
        id, question, options, order_index,
      })),
    });
  }

  const fullQuestions = db.prepare(`
    SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index, id
  `).all(quiz.id).map((q) => ({ ...q, options: JSON.parse(q.options) }));

  res.json({ ...quiz, questions: fullQuestions });
});

router.post('/', authenticate, requireRole('teacher'), (req, res) => {
  const { course_id, title, passing_score, questions } = req.body;

  if (!course_id || !title) {
    return res.status(400).json({ error: 'course_id and title are required' });
  }

  if (!verifyCourseOwnership(course_id, req.user.id)) {
    return res.status(403).json({ error: 'Not your course' });
  }

  const insertQuiz = db.prepare(
    'INSERT INTO quizzes (course_id, title, passing_score) VALUES (?, ?, ?)'
  );
  const insertQuestion = db.prepare(`
    INSERT INTO quiz_questions (quiz_id, question, options, correct_index, order_index)
    VALUES (?, ?, ?, ?, ?)
  `);

  const createQuiz = db.transaction(() => {
    const result = insertQuiz.run(course_id, title, passing_score || 70);
    const quizId = result.lastInsertRowid;

    if (questions?.length) {
      questions.forEach((q, i) => {
        insertQuestion.run(
          quizId,
          q.question,
          JSON.stringify(q.options),
          q.correct_index,
          q.order_index ?? i
        );
      });
    }

    return quizId;
  });

  const quizId = createQuiz();
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(quizId);
  res.status(201).json(quiz);
});

router.delete('/:id', authenticate, requireRole('teacher'), (req, res) => {
  const quiz = db.prepare(`
    SELECT q.*, c.teacher_id FROM quizzes q
    JOIN courses c ON c.id = q.course_id
    WHERE q.id = ?
  `).get(req.params.id);

  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  if (quiz.teacher_id !== req.user.id) return res.status(403).json({ error: 'Not your quiz' });

  db.prepare('DELETE FROM quizzes WHERE id = ?').run(quiz.id);
  res.json({ message: 'Quiz deleted' });
});

router.post('/:id/submit', authenticate, requireRole('student'), (req, res) => {
  const { answers } = req.body;
  if (!Array.isArray(answers)) {
    return res.status(400).json({ error: 'answers array is required' });
  }

  const quiz = db.prepare(`
    SELECT q.*, c.id as course_id FROM quizzes q
    JOIN courses c ON c.id = q.course_id
    WHERE q.id = ?
  `).get(req.params.id);

  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const enrollment = db.prepare(
    'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?'
  ).get(req.user.id, quiz.course_id);

  if (!enrollment) return res.status(403).json({ error: 'Not enrolled in this course' });

  const questions = db.prepare(
    'SELECT id, correct_index FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index, id'
  ).all(quiz.id);

  let correct = 0;
  const results = questions.map((q, i) => {
    const isCorrect = answers[i] === q.correct_index;
    if (isCorrect) correct++;
    return { questionId: q.id, correct: isCorrect, correctIndex: q.correct_index };
  });

  const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  const passed = score >= quiz.passing_score ? 1 : 0;

  db.prepare(`
    INSERT INTO quiz_attempts (student_id, quiz_id, score, passed, answers)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.user.id, quiz.id, score, passed, JSON.stringify(answers));

  res.json({ score, passed: !!passed, totalQuestions: questions.length, correct, results });
});

export default router;
