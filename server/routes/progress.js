import { Router } from 'express';
import db from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', authenticate, requireRole('student'), (req, res) => {
  const enrollments = db.prepare(`
    SELECT c.id, c.title, c.description, u.name as teacher_name,
      (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as total_lessons,
      (SELECT COUNT(*) FROM lesson_progress lp
        JOIN lessons l ON l.id = lp.lesson_id
        WHERE lp.student_id = ? AND l.course_id = c.id AND lp.completed = 1
      ) as completed_lessons
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    JOIN users u ON u.id = c.teacher_id
    WHERE e.student_id = ?
    ORDER BY e.enrolled_at DESC
  `).all(req.user.id, req.user.id);

  const courses = enrollments.map((c) => ({
    ...c,
    progress_percent: c.total_lessons
      ? Math.round((c.completed_lessons / c.total_lessons) * 100)
      : 0,
  }));

  const recentAttempts = db.prepare(`
    SELECT qa.*, q.title as quiz_title, c.title as course_title
    FROM quiz_attempts qa
    JOIN quizzes q ON q.id = qa.quiz_id
    JOIN courses c ON c.id = q.course_id
    WHERE qa.student_id = ?
    ORDER BY qa.attempted_at DESC
    LIMIT 5
  `).all(req.user.id);

  res.json({ courses, recentAttempts });
});

export default router;
