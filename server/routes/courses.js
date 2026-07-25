import { Router } from 'express';
import db from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, (req, res) => {
  if (req.user.role === 'teacher') {
    const courses = db.prepare(`
      SELECT c.*, u.name as teacher_name,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count
      FROM courses c
      JOIN users u ON c.teacher_id = u.id
      WHERE c.teacher_id = ?
      ORDER BY c.created_at DESC
    `).all(req.user.id);
    return res.json(courses);
  }

  const courses = db.prepare(`
    SELECT c.*, u.name as teacher_name,
      (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count,
      CASE WHEN e.id IS NOT NULL THEN 1 ELSE 0 END as enrolled
    FROM courses c
    JOIN users u ON c.teacher_id = u.id
    LEFT JOIN enrollments e ON e.course_id = c.id AND e.student_id = ?
    ORDER BY c.created_at DESC
  `).all(req.user.id);

  res.json(courses);
});

router.get('/:id', authenticate, (req, res) => {
  const course = db.prepare(`
    SELECT c.*, u.name as teacher_name
    FROM courses c
    JOIN users u ON c.teacher_id = u.id
    WHERE c.id = ?
  `).get(req.params.id);

  if (!course) return res.status(404).json({ error: 'Course not found' });

  const lessons = db.prepare(`
    SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index, id
  `).all(course.id);

  const quizzes = db.prepare(`
    SELECT id, title, passing_score,
      (SELECT COUNT(*) FROM quiz_questions WHERE quiz_id = quizzes.id) as question_count
    FROM quizzes WHERE course_id = ?
  `).all(course.id);

  let progress = null;
  if (req.user.role === 'student') {
    const enrollment = db.prepare(
      'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?'
    ).get(req.user.id, course.id);

    const completedLessons = db.prepare(`
      SELECT lp.lesson_id FROM lesson_progress lp
      JOIN lessons l ON l.id = lp.lesson_id
      WHERE lp.student_id = ? AND l.course_id = ? AND lp.completed = 1
    `).all(req.user.id, course.id);

    progress = {
      enrolled: !!enrollment,
      completedLessons: completedLessons.map((l) => l.lesson_id),
      totalLessons: lessons.length,
      percent: lessons.length
        ? Math.round((completedLessons.length / lessons.length) * 100)
        : 0,
    };
  }

  res.json({ ...course, lessons, quizzes, progress });
});

router.post('/', authenticate, requireRole('teacher'), (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const result = db.prepare(
    'INSERT INTO courses (title, description, teacher_id) VALUES (?, ?, ?)'
  ).run(title, description || '', req.user.id);

  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(course);
});

router.put('/:id', authenticate, requireRole('teacher'), (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ? AND teacher_id = ?').get(
    req.params.id, req.user.id
  );
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const { title, description } = req.body;
  db.prepare('UPDATE courses SET title = ?, description = ? WHERE id = ?').run(
    title ?? course.title,
    description ?? course.description,
    course.id
  );

  res.json(db.prepare('SELECT * FROM courses WHERE id = ?').get(course.id));
});

router.delete('/:id', authenticate, requireRole('teacher'), (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ? AND teacher_id = ?').get(
    req.params.id, req.user.id
  );
  if (!course) return res.status(404).json({ error: 'Course not found' });

  db.prepare('DELETE FROM courses WHERE id = ?').run(course.id);
  res.json({ message: 'Course deleted' });
});

router.post('/:id/enroll', authenticate, requireRole('student'), (req, res) => {
  const course = db.prepare('SELECT id FROM courses WHERE id = ?').get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  try {
    db.prepare('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)').run(
      req.user.id, course.id
    );
  } catch {
    return res.status(409).json({ error: 'Already enrolled' });
  }

  res.status(201).json({ message: 'Enrolled successfully' });
});

export default router;
