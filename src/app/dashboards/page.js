'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import SidebarLayout from '../../components/SidebarLayout';

export default function Dashboard() {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', type: 'prod' });
  const [copiedId, setCopiedId] = useState(null);
  const [visibleKeys, setVisibleKeys] = useState(new Set());

  // Fetch API keys
  const fetchApiKeys = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/keys');
      const data = await response.json();
      setApiKeys(data.apiKeys);
      setError(null);
    } catch (err) {
      setError('Failed to fetch API keys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApiKeys();
  }, []);

  // Create new API key
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchApiKeys();
        setFormData({ name: '', description: '', type: 'prod' });
        setShowForm(false);
        toast.success('API key created successfully!');
      } else {
        const data = await response.json();
        const errorMsg = data.error || 'Failed to create API key';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      const errorMsg = 'Failed to create API key';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  // Update API key
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/keys/${editingKey.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchApiKeys();
        setFormData({ name: '', description: '', type: 'prod' });
        setEditingKey(null);
        toast.success('API key updated successfully!');
      } else {
        const data = await response.json();
        const errorMsg = data.error || 'Failed to update API key';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      const errorMsg = 'Failed to update API key';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  // Delete API key
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this API key?')) return;

    try {
      const response = await fetch(`/api/keys/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchApiKeys();
        toast.success('API key deleted successfully!');
      } else {
        const errorMsg = 'Failed to delete API key';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      const errorMsg = 'Failed to delete API key';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  // Edit mode
  const startEdit = (key) => {
    setEditingKey(key);
    setFormData({ name: key.name, description: key.description, type: key.type || 'prod' });
    setShowForm(false);
  };

  // Cancel edit/create
  const cancelForm = () => {
    setShowForm(false);
    setEditingKey(null);
    setFormData({ name: '', description: '', type: 'prod' });
  };

  // Close modal on ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && (showForm || editingKey)) {
        setShowForm(false);
        setEditingKey(null);
        setFormData({ name: '', description: '', type: 'prod' });
      }
    };
    if (showForm || editingKey) {
      window.addEventListener('keydown', handleEsc);
      return () => window.removeEventListener('keydown', handleEsc);
    }
  }, [showForm, editingKey]);

  // Copy to clipboard
  const copyToClipboard = (key, id) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    toast.success('API key copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Toggle key visibility
  const toggleKeyVisibility = (id) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Mask API key
  const maskKey = (key) => {
    if (key.length <= 8) return '*'.repeat(key.length);
    return key.substring(0, 8) + '*'.repeat(key.length - 8);
  };

  return (
    <SidebarLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-emerald-50/30 dark:from-zinc-950 dark:via-blue-950/20 dark:to-emerald-950/20">
        {/* Top Navigation */}
        <div className="border-b border-zinc-200 dark:border-zinc-800">
          <div className="mx-auto max-w-7xl px-6 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                ← Home
              </Link>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <span className="text-zinc-700 dark:text-zinc-300">Operational</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm text-emerald-600 dark:text-emerald-400 mb-2 font-medium">Pages / Overview</p>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 dark:from-emerald-400 dark:via-teal-400 dark:to-blue-400 bg-clip-text text-transparent">Overview</h1>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200">
            {error}
          </div>
        )}

        {/* Current Plan Section */}
        <div className="mb-8 rounded-2xl bg-gradient-to-br from-emerald-900/90 via-teal-900/90 to-blue-900/90 p-8 backdrop-blur-sm border border-emerald-800/30 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <p className="text-xs font-semibold text-emerald-200/80 uppercase tracking-wider">Current Plan</p>
            <button className="rounded-lg bg-white/10 backdrop-blur-sm px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-all border border-white/20 hover:border-white/30">
              💳 Manage Plan
            </button>
          </div>
          <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">Researcher</h2>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-emerald-100">API Usage</p>
                <p className="text-sm font-medium text-white">0 / 1,000 Credits</p>
              </div>
              <p className="text-xs text-emerald-200/70 mb-2">Monthly plan</p>
              <div className="h-2 bg-black/20 backdrop-blur-sm rounded-full overflow-hidden border border-white/10">
                <div className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 w-0 shadow-lg"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Create/Edit Form Modal */}
        {(showForm || editingKey) && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-200"
              onClick={cancelForm}
            ></div>
            
            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div 
                className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-6 py-4">
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {editingKey ? 'Edit API Key' : 'Create New API Key'}
                  </h2>
                  <button
                    onClick={cancelForm}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Modal Body */}
                <form onSubmit={editingKey ? handleUpdate : handleCreate} className="p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        placeholder="My API Key"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                        Type *
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                      >
                        <option value="dev">dev</option>
                        <option value="prod">prod</option>
                        <option value="test">test</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      rows="3"
                      className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 resize-none"
                      placeholder="Optional description for this API key..."
                    />
                  </div>

                  {/* Modal Footer */}
                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={cancelForm}
                      className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-5 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-medium text-white hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-emerald-500/30 hover:scale-105"
                    >
                      {editingKey ? 'Update Key' : 'Create Key'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* API Keys Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent">API Keys</h2>
            <button
              onClick={() => {
                setShowForm(true);
                setEditingKey(null);
                setFormData({ name: '', description: '', type: 'prod' });
              }}
              className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-emerald-500/30 hover:scale-105"
            >
              + Add Key
            </button>
          </div>

          {loading ? (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-12 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-solid border-zinc-400 border-r-transparent"></div>
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-12 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No API keys yet. Create your first one!
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-white dark:bg-zinc-900/50 shadow-lg">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-emerald-50/80 via-teal-50/50 to-blue-50/30 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-blue-950/20 border-b border-emerald-100 dark:border-emerald-900/30">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Usage</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Key</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">Options</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50 dark:divide-emerald-950/20">
                  {apiKeys.map((key) => (
                    <tr key={key.id} className="hover:bg-gradient-to-r hover:from-emerald-50/30 hover:to-blue-50/20 dark:hover:from-emerald-950/10 dark:hover:to-blue-950/10 transition-all">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{key.name}</div>
                        {key.description && (
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{key.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          key.type === 'dev' 
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 ring-1 ring-emerald-300 dark:ring-emerald-700' 
                            : key.type === 'test'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 ring-1 ring-blue-300 dark:ring-blue-700'
                            : 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300 ring-1 ring-teal-300 dark:ring-teal-700'
                        }`}>
                          {key.type || 'prod'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-900 dark:text-zinc-100">
                        {key.usage || 0}
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-sm font-mono px-3 py-1.5 rounded-md bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/30">
                          {visibleKeys.has(key.id) ? key.key : maskKey(key.key)}
                        </code>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => toggleKeyVisibility(key.id)}
                            className="p-2 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-all hover:scale-110"
                            title={visibleKeys.has(key.id) ? 'Hide key' : 'Show key'}
                          >
                            {visibleKeys.has(key.id) ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            )}
                          </button>
                          <button
                            onClick={() => copyToClipboard(key.key, key.id)}
                            className="p-2 rounded-lg text-teal-600 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/30 transition-all hover:scale-110"
                            title="Copy key"
                          >
                            {copiedId === key.id ? (
                              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            )}
                          </button>
                          <button
                            onClick={() => startEdit(key)}
                            className="p-2 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all hover:scale-110"
                            title="Edit key"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(key.id)}
                            className="p-2 rounded-lg text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all hover:scale-110"
                            title="Delete key"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
