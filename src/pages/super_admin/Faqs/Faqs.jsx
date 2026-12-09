import { useEffect, useState } from 'react';
import { HelpCircle, Plus, Pencil, Trash2, X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

const Faqs = () => {
  const { state, currentUser, syncFaqs, createFaq, updateFaq, deleteFaq } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser?.token) {
      syncFaqs(currentUser.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.token]);

  const faqs = state.faqs || [];

  const openCreate = () => {
    setEditingId(null);
    setQuestion('');
    setAnswer('');
    setError('');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setQuestion(item.question || '');
    setAnswer(item.answer || '');
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!question.trim() || !answer.trim()) {
      setError('Both question and answer are required.');
      return;
    }

    setSaving(true);
    const payload = { question: question.trim(), answer: answer.trim() };
    const res = editingId ? await updateFaq(editingId, payload) : await createFaq(payload);
    setSaving(false);

    if (!res.ok) {
      setError(res.message || 'Operation failed.');
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setQuestion('');
    setAnswer('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return;
    const res = await deleteFaq(id);
    if (!res.ok) {
      alert(res.message || 'Failed to delete FAQ.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="page-header mb-0">
          <p className="breadcrumb-label">SUPER ADMIN</p>
          <h2>Frequently Asked Questions</h2>
          <p>Manage FAQs displayed across the User and Driver mobile apps.</p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90 border-0"
          style={{ backgroundColor: '#00D6CC', boxShadow: '0 4px 12px rgba(0, 214, 204, 0.25)' }}
        >
          <Plus size={18} /> Add FAQ
        </button>
      </div>

      {showForm && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit FAQ' : 'Add New FAQ'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Question *</label>
              <input
                type="text"
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. How do I request a ride?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Answer *</label>
              <textarea
                rows="3"
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Enter detailed answer..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl px-6 py-2.5 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-60 border-0"
                style={{ backgroundColor: '#00D6CC' }}
              >
                {saving ? 'Saving...' : editingId ? 'Update FAQ' : 'Create FAQ'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {faqs.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
            No FAQs found. Click "Add FAQ" to create one.
          </div>
        ) : (
          faqs.map((faq) => (
            <div key={faq._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-[#031E3C] p-2 text-[#00D6CC] shrink-0">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{faq.question}</h4>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(faq)}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 border border-slate-200"
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(faq._id)}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-200 transition"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Faqs;

