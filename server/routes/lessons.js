import { Router } from 'express';
import db from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

function verifyCourseOwnership(courseId, teacherId) {
  return db.prepare('SELECT id FROM courses WHERE id = ? AND teacher_id = ?').get(courseId, teacherId);
}

router.post('/', authenticate, requireRole('teacher'), (req, res) => {
  const { course_id, title, description, video_url, order_index, duration_minutes } = req.body;

  if (!course_id || !title || !video_url) {
    return res.status(400).json({ error: 'course_id, title, and video_url are required' });
  }

  if (!verifyCourseOwnership(course_id, req.user.id)) {
    return res.status(403).json({ error: 'Not your course' });
  }

  const maxOrder = db.prepare(
    'SELECT COALESCE(MAX(order_index), -1) as max_order FROM lessons WHERE course_id = ?'
  ).get(course_id);

  const result = db.prepare(`
    INSERT INTO lessons (course_id, title, description, video_url, order_index, duration_minutes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    course_id,
    title,
    description || '',
    video_url,
    order_index ?? maxOrder.max_order + 1,
    duration_minutes || 0
  );

  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(lesson);
});

router.put('/:id', authenticate, requireRole('teacher'), (req, res) => {
  const lesson = db.prepare(`
    SELECT l.*, c.teacher_id FROM lessons l
    JOIN courses c ON c.id = l.course_id
    WHERE l.id = ?
  `).get(req.params.id);

  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (lesson.teacher_id !== req.user.id) return res.status(403).json({ error: 'Not your lesson' });

  const { title, description, video_url, order_index, duration_minutes } = req.body;
  db.prepare(`
    UPDATE lessons SET title = ?, description = ?, video_url = ?, order_index = ?, duration_minutes = ?
    WHERE id = ?
  `).run(
    title ?? lesson.title,
    description ?? lesson.description,
    video_url ?? lesson.video_url,
    order_index ?? lesson.order_index,
    duration_minutes ?? lesson.duration_minutes,
    lesson.id
  );

  res.json(db.prepare('SELECT * FROM lessons WHERE id = ?').get(lesson.id));
});

router.delete('/:id', authenticate, requireRole('teacher'), (req, res) => {
  const lesson = db.prepare(`
    SELECT l.*, c.teacher_id FROM lessons l
    JOIN courses c ON c.id = l.course_id
    WHERE l.id = ?
  `).get(req.params.id);

  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (lesson.teacher_id !== req.user.id) return res.status(403).json({ error: 'Not your lesson' });

  db.prepare('DELETE FROM lessons WHERE id = ?').run(lesson.id);
  res.json({ message: 'Lesson deleted' });
});

router.post('/:id/complete', authenticate, requireRole('student'), (req, res) => {
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  const enrollment = db.prepare(
    'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?'
  ).get(req.user.id, lesson.course_id);

  if (!enrollment) return res.status(403).json({ error: 'Not enrolled in this course' });

  db.prepare(`
    INSERT INTO lesson_progress (student_id, lesson_id, completed, completed_at)
    VALUES (?, ?, 1, CURRENT_TIMESTAMP)
    ON CONFLICT(student_id, lesson_id) DO UPDATE SET completed = 1, completed_at = CURRENT_TIMESTAMP
  `).run(req.user.id, lesson.id);

  res.json({ message: 'Lesson marked complete' });
});

export default router;
