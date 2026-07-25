import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherCourseDetail from './pages/TeacherCourseDetail';
import StudentDashboard from './pages/StudentDashboard';
import StudentCourseDetail from './pages/StudentCourseDetail';
import QuizView from './pages/QuizView';

function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }

  return (
    <Layout>
      <div className="text-center py-20">
        <h1 className="text-4xl font-bold text-slate-900">
          Welcome to <span className="text-brand-600">ThisAcademy</span>
        </h1>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
          A modern Learning Management System for teachers and students.
          Create courses, watch video lessons, track progress, and take quizzes.
        </p>
        <div className="mt-8 flex gap-4 justify-center">
          <a href="/login" className="btn-primary px-8 py-3 text-base">Sign In</a>
          <a href="/register" className="btn-secondary px-8 py-3 text-base">Get Started</a>
        </div>
        <div className="mt-16 grid gap-8 sm:grid-cols-3 max-w-4xl mx-auto text-left">
          <div className="card">
            <div className="text-2xl mb-2">📚</div>
            <h3 className="font-semibold">Course Management</h3>
            <p className="text-sm text-slate-600 mt-1">
              Teachers create courses with video lessons and quizzes.
            </p>
          </div>
          <div className="card">
            <div className="text-2xl mb-2">🎬</div>
            <h3 className="font-semibold">Video Lessons</h3>
            <p className="text-sm text-slate-600 mt-1">
              Students watch embedded video content and mark lessons complete.
            </p>
          </div>
          <div className="card">
            <div className="text-2xl mb-2">📊</div>
            <h3 className="font-semibold">Progress Tracking</h3>
            <p className="text-sm text-slate-600 mt-1">
              Track lesson completion and quiz scores in real time.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute role="teacher" />}>
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/teacher/courses/:id" element={<TeacherCourseDetail />} />
      </Route>

      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/courses/:id" element={<StudentCourseDetail />} />
        <Route path="/student/quiz/:id" element={<QuizView />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
