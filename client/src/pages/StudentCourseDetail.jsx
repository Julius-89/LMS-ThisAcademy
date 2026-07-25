import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import Layout from '../components/Layout';
import ProgressBar from '../components/ProgressBar';

function getEmbedUrl(url) {
  if (url.includes('youtube.com/watch')) {
    const id = new URL(url).searchParams.get('v');
    return id ? `https://www.youtube.com/embed/${id}` : url;
  }
  if (url.includes('youtu.be/')) {
    const id = url.split('youtu.be/')[1]?.split('?')[0];
    return id ? `https://www.youtube.com/embed/${id}` : url;
  }
  return url;
}

export default function StudentCourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completing, setCompleting] = useState(false);

  const loadCourse = () => {
    api.courses.get(id)
      .then((data) => {
        setCourse(data);
        if (!activeLesson && data.lessons?.length > 0) {
          setActiveLesson(data.lessons[0]);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(loadCourse, [id]);

  const handleComplete = async () => {
    if (!activeLesson) return;
    setCompleting(true);
    try {
      await api.lessons.complete(activeLesson.id);
      loadCourse();
    } catch (err) {
      setError(err.message);
    } finally {
      setCompleting(false);
    }
  };

  const isCompleted = (lessonId) =>
    course?.progress?.completedLessons?.includes(lessonId);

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

  if (!course.progress?.enrolled) {
    return (
      <Layout>
        <p className="text-red-600">You are not enrolled in this course.</p>
        <Link to="/student" className="btn-primary mt-4 inline-block">Back to Dashboard</Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <Link to="/student" className="text-sm text-brand-600 hover:text-brand-700 mb-4 inline-block">
        &larr; Back to dashboard
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
        <p className="text-slate-600 mt-1">{course.description}</p>
        <div className="mt-4 max-w-md">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-600">Course Progress</span>
            <span className="font-medium">{course.progress.percent}%</span>
          </div>
          <ProgressBar percent={course.progress.percent} />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {activeLesson ? (
            <>
              <div className="card p-0 overflow-hidden">
                <div className="aspect-video bg-black">
                  {activeLesson.video_url.includes('youtube') || activeLesson.video_url.includes('youtu.be') ? (
                    <iframe
                      src={getEmbedUrl(activeLesson.video_url)}
                      title={activeLesson.title}
                      className="h-full w-full"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  ) : (
                    <video
                      src={activeLesson.video_url}
                      controls
                      className="h-full w-full"
                    />
                  )}
                </div>
              </div>
              <div className="card">
                <h2 className="text-xl font-semibold">{activeLesson.title}</h2>
                <p className="text-slate-600 mt-2">{activeLesson.description}</p>
                <div className="mt-4 flex items-center gap-3">
                  {isCompleted(activeLesson.id) ? (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                      Completed
                    </span>
                  ) : (
                    <button onClick={handleComplete} className="btn-primary" disabled={completing}>
                      {completing ? 'Saving...' : 'Mark as Complete'}
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="card text-center py-12">
              <p className="text-slate-600">No lessons available yet.</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3">Lessons</h3>
            <div className="space-y-2">
              {course.lessons.map((lesson, i) => (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`w-full text-left rounded-lg border p-3 text-sm transition-colors ${
                    activeLesson?.id === lesson.id
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isCompleted(lesson.id) ? (
                      <span className="text-green-600">&#10003;</span>
                    ) : (
                      <span className="text-slate-400">{i + 1}</span>
                    )}
                    <span className="font-medium">{lesson.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {course.quizzes?.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Quizzes</h3>
              <div className="space-y-2">
                {course.quizzes.map((quiz) => (
                  <Link
                    key={quiz.id}
                    to={`/student/quiz/${quiz.id}`}
                    className="block rounded-lg border border-slate-200 p-3 text-sm hover:border-brand-300 hover:bg-brand-50 transition-colors"
                  >
                    <span className="font-medium">{quiz.title}</span>
                    <span className="block text-xs text-slate-500 mt-1">
                      {quiz.question_count} questions · Pass: {quiz.passing_score}%
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
