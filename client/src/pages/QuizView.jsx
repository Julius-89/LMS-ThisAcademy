import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import Layout from '../components/Layout';

export default function QuizView() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.quizzes.get(id)
      .then((data) => {
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(null));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answers.some((a) => a === null)) {
      setError('Please answer all questions');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.quizzes.submit(id, answers);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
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

  if (!quiz) {
    return (
      <Layout>
        <p className="text-red-600">{error || 'Quiz not found'}</p>
      </Layout>
    );
  }

  if (result) {
    return (
      <Layout>
        <div className="mx-auto max-w-lg">
          <div className="card text-center">
            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold ${
                result.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {result.score}%
            </div>
            <h1 className="text-2xl font-bold mt-4">
              {result.passed ? 'Congratulations!' : 'Keep Learning'}
            </h1>
            <p className="text-slate-600 mt-2">
              You got {result.correct} out of {result.totalQuestions} questions correct.
            </p>
            {!result.passed && (
              <p className="text-sm text-slate-500 mt-1">
                You need {quiz.passing_score}% to pass. Try again!
              </p>
            )}

            <div className="mt-6 space-y-3 text-left">
              {quiz.questions.map((q, i) => {
                const r = result.results[i];
                return (
                  <div
                    key={q.id}
                    className={`rounded-lg p-3 text-sm ${
                      r.correct ? 'bg-green-50' : 'bg-red-50'
                    }`}
                  >
                    <p className="font-medium">{q.question}</p>
                    {!r.correct && (
                      <p className="text-xs text-slate-600 mt-1">
                        Correct answer: {q.options[r.correctIndex]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <Link to="/student" className="btn-primary mt-6 inline-block">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Link to="/student" className="text-sm text-brand-600 hover:text-brand-700 mb-4 inline-block">
        &larr; Back to dashboard
      </Link>

      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          <p className="text-sm text-slate-600 mt-1">
            {quiz.questions.length} questions · Passing score: {quiz.passing_score}%
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {quiz.questions.map((q, qi) => (
            <div key={q.id} className="card">
              <p className="font-medium mb-3">
                {qi + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => (
                  <label
                    key={oi}
                    className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                      answers[qi] === oi
                        ? 'border-brand-600 bg-brand-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${qi}`}
                      checked={answers[qi] === oi}
                      onChange={() => {
                        const next = [...answers];
                        next[qi] = oi;
                        setAnswers(next);
                      }}
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
