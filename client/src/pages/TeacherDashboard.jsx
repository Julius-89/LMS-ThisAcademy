import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import Layout from '../components/Layout';

export default function TeacherDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '' });
  const [error, setError] = useState('');

  const loadCourses = () => {
    api.courses.list()
      .then(setCourses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(loadCourses, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.courses.create(form);
      setForm({ title: '', description: '' });
      setShowForm(false);
      loadCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this course and all its content?')) return;
    try {
      await api.courses.delete(id);
      loadCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teacher Dashboard</h1>
          <p className="text-slate-600 mt-1">Create and manage your courses</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ New Course'}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="card mb-8 space-y-4">
          <h2 className="text-lg font-semibold">Create Course</h2>
          <div>
            <label className="label">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              placeholder="Introduction to Web Development"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input min-h-[100px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What will students learn?"
            />
          </div>
          <button type="submit" className="btn-primary">Create Course</button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      ) : courses.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-600">No courses yet. Create your first course to get started.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div key={course.id} className="card flex flex-col">
              <h3 className="text-lg font-semibold text-slate-900">{course.title}</h3>
              <p className="mt-2 text-sm text-slate-600 line-clamp-2 flex-1">
                {course.description || 'No description'}
              </p>
              <div className="mt-4 flex gap-4 text-xs text-slate-500">
                <span>{course.lesson_count} lessons</span>
                <span>{course.student_count} students</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Link to={`/teacher/courses/${course.id}`} className="btn-primary flex-1 text-center">
                  Manage
                </Link>
                <button onClick={() => handleDelete(course.id)} className="btn-danger">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
