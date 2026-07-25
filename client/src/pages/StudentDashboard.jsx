import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import Layout from '../components/Layout';
import ProgressBar from '../components/ProgressBar';

export default function StudentDashboard() {
  const [courses, setCourses] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('enrolled');

  useEffect(() => {
    Promise.all([api.courses.list(), api.progress.dashboard()])
      .then(([allCourses, dash]) => {
        setCourses(allCourses);
        setDashboard(dash);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (courseId) => {
    setError('');
    try {
      await api.courses.enroll(courseId);
      const [allCourses, dash] = await Promise.all([
        api.courses.list(),
        api.progress.dashboard(),
      ]);
      setCourses(allCourses);
      setDashboard(dash);
      setTab('enrolled');
    } catch (err) {
      setError(err.message);
    }
  };

  const enrolledCourses = dashboard?.courses || [];
  const availableCourses = courses.filter((c) => !c.enrolled);

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="text-slate-600 mt-1">Learn, track progress, and take quizzes</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      ) : (
        <>
          {enrolledCourses.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3 mb-8">
              <div className="card">
                <p className="text-sm text-slate-600">Enrolled Courses</p>
                <p className="text-3xl font-bold text-brand-600 mt-1">{enrolledCourses.length}</p>
              </div>
              <div className="card">
                <p className="text-sm text-slate-600">Lessons Completed</p>
                <p className="text-3xl font-bold text-brand-600 mt-1">
                  {enrolledCourses.reduce((sum, c) => sum + c.completed_lessons, 0)}
                </p>
              </div>
              <div className="card">
                <p className="text-sm text-slate-600">Quizzes Taken</p>
                <p className="text-3xl font-bold text-brand-600 mt-1">
                  {dashboard?.recentAttempts?.length || 0}
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-2 mb-6 border-b border-slate-200">
            {[
              { key: 'enrolled', label: 'My Courses' },
              { key: 'browse', label: 'Browse Courses' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                  tab === key
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'enrolled' && (
            <div className="space-y-4">
              {enrolledCourses.length === 0 ? (
                <div className="card text-center py-12">
                  <p className="text-slate-600">You're not enrolled in any courses yet.</p>
                  <button onClick={() => setTab('browse')} className="btn-primary mt-4">
                    Browse Courses
                  </button>
                </div>
              ) : (
                enrolledCourses.map((course) => (
                  <div key={course.id} className="card">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold">{course.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">{course.description}</p>
                        <p className="text-xs text-slate-500 mt-2">By {course.teacher_name}</p>
                      </div>
                      <Link to={`/student/courses/${course.id}`} className="btn-primary shrink-0">
                        Continue
                      </Link>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">Progress</span>
                        <span className="font-medium">{course.progress_percent}%</span>
                      </div>
                      <ProgressBar percent={course.progress_percent} />
                      <p className="text-xs text-slate-500 mt-1">
                        {course.completed_lessons} of {course.total_lessons} lessons completed
                      </p>
                    </div>
                  </div>
                ))
              )}

              {dashboard?.recentAttempts?.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-lg font-semibold mb-4">Recent Quiz Results</h2>
                  <div className="space-y-2">
                    {dashboard.recentAttempts.map((attempt) => (
                      <div key={attempt.id} className="card flex items-center justify-between py-3">
                        <div>
                          <p className="font-medium text-sm">{attempt.quiz_title}</p>
                          <p className="text-xs text-slate-500">{attempt.course_title}</p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            attempt.passed
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {attempt.score}% {attempt.passed ? 'Passed' : 'Failed'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'browse' && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {availableCourses.length === 0 ? (
                <div className="col-span-full card text-center py-12">
                  <p className="text-slate-600">No new courses available.</p>
                </div>
              ) : (
                availableCourses.map((course) => (
                  <div key={course.id} className="card flex flex-col">
                    <h3 className="text-lg font-semibold">{course.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 flex-1 line-clamp-3">
                      {course.description || 'No description'}
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      By {course.teacher_name} · {course.lesson_count} lessons
                    </p>
                    <button onClick={() => handleEnroll(course.id)} className="btn-primary mt-4">
                      Enroll
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
