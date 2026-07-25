import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import Layout from '../components/Layout';

const emptyQuestion = () => ({
  question: '',
  options: ['', '', '', ''],
  correct_index: 0,
});

export default function TeacherCourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('lessons');
  const [lessonForm, setLessonForm] = useState({
    title: '', description: '', video_url: '', duration_minutes: '',
  });
  const [quizForm, setQuizForm] = useState({
    title: '', passing_score: 70, questions: [emptyQuestion()],
  });

  const loadCourse = () => {
    api.courses.get(id)
      .then(setCourse)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(loadCourse, [id]);

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.lessons.create({
        course_id: Number(id),
        ...lessonForm,
        duration_minutes: Number(lessonForm.duration_minutes) || 0,
      });
      setLessonForm({ title: '', description: '', video_url: '', duration_minutes: '' });
      loadCourse();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!confirm('Delete this lesson?')) return;
    try {
      await api.lessons.delete(lessonId);
      loadCourse();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddQuiz = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.quizzes.create({
        course_id: Number(id),
        title: quizForm.title,
        passing_score: Number(quizForm.passing_score),
        questions: quizForm.questions.filter((q) => q.question.trim()),
      });
      setQuizForm({ title: '', passing_score: 70, questions: [emptyQuestion()] });
      loadCourse();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!confirm('Delete this quiz?')) return;
    try {
      await api.quizzes.delete(quizId);
      loadCourse();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateQuestion = (index, field, value) => {
    const questions = [...quizForm.questions];
    questions[index] = { ...questions[index], [field]: value };
    setQuizForm({ ...quizForm, questions });
  };

  const updateOption = (qIndex, oIndex, value) => {
    const questions = [...quizForm.questions];
    const options = [...questions[qIndex].options];
    options[oIndex] = value;
    questions[qIndex] = { ...questions[qIndex], options };
    setQuizForm({ ...quizForm, questions });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <p className="text-red-600">{error || 'Course not found'}</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <Link to="/teacher" className="text-sm text-brand-600 hover:text-brand-700 mb-4 inline-block">
        &larr; Back to courses
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
        <p className="text-slate-600 mt-1">{course.description}</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {['lessons', 'quizzes'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px capitalize ${
              tab === t
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'lessons' && (
        <div className="space-y-8">
          <form onSubmit={handleAddLesson} className="card space-y-4">
            <h2 className="text-lg font-semibold">Add Video Lesson</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Title</label>
                <input
                  className="input"
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Duration (minutes)</label>
                <input
                  type="number"
                  className="input"
                  value={lessonForm.duration_minutes}
                  onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label">Video URL (YouTube embed or direct link)</label>
              <input
                className="input"
                value={lessonForm.video_url}
                onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                required
                placeholder="https://www.youtube.com/embed/..."
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input"
                value={lessonForm.description}
                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">Add Lesson</button>
          </form>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Lessons ({course.lessons?.length || 0})</h2>
            {course.lessons?.length === 0 ? (
              <p className="text-slate-600 text-sm">No lessons yet.</p>
            ) : (
              course.lessons.map((lesson, i) => (
                <div key={lesson.id} className="card flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500">Lesson {i + 1}</span>
                    <h3 className="font-medium">{lesson.title}</h3>
                    {lesson.duration_minutes > 0 && (
                      <span className="text-xs text-slate-500">{lesson.duration_minutes} min</span>
                    )}
                  </div>
                  <button onClick={() => handleDeleteLesson(lesson.id)} className="btn-danger text-sm py-1">
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="space-y-8">
          <form onSubmit={handleAddQuiz} className="card space-y-4">
            <h2 className="text-lg font-semibold">Create Quiz</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Quiz Title</label>
                <input
                  className="input"
                  value={quizForm.title}
                  onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Passing Score (%)</label>
                <input
                  type="number"
                  className="input"
                  value={quizForm.passing_score}
                  onChange={(e) => setQuizForm({ ...quizForm, passing_score: e.target.value })}
                  min={0}
                  max={100}
                />
              </div>
            </div>

            {quizForm.questions.map((q, qi) => (
              <div key={qi} className="rounded-lg border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">Question {qi + 1}</span>
                  {quizForm.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const questions = quizForm.questions.filter((_, i) => i !== qi);
                        setQuizForm({ ...quizForm, questions });
                      }}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  className="input"
                  value={q.question}
                  onChange={(e) => updateQuestion(qi, 'question', e.target.value)}
                  placeholder="Enter question"
                  required
                />
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qi}`}
                      checked={q.correct_index === oi}
                      onChange={() => updateQuestion(qi, 'correct_index', oi)}
                    />
                    <input
                      className="input"
                      value={opt}
                      onChange={(e) => updateOption(qi, oi, e.target.value)}
                      placeholder={`Option ${oi + 1}`}
                      required
                    />
                  </div>
                ))}
              </div>
            ))}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setQuizForm({ ...quizForm, questions: [...quizForm.questions, emptyQuestion()] })
                }
                className="btn-secondary"
              >
                + Add Question
              </button>
              <button type="submit" className="btn-primary">Create Quiz</button>
            </div>
          </form>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Quizzes ({course.quizzes?.length || 0})</h2>
            {course.quizzes?.length === 0 ? (
              <p className="text-slate-600 text-sm">No quizzes yet.</p>
            ) : (
              course.quizzes.map((quiz) => (
                <div key={quiz.id} className="card flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">{quiz.title}</h3>
                    <span className="text-xs text-slate-500">
                      {quiz.question_count} questions · Pass: {quiz.passing_score}%
                    </span>
                  </div>
                  <button onClick={() => handleDeleteQuiz(quiz.id)} className="btn-danger text-sm py-1">
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
