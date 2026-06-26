import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'https://snippet-manager-api-snxu.onrender.com/api';

export default function App() {
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [copied, setCopied] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    language: '',
    code: '',
    description: '',
    tags: ''
  });

  // Fetch snippets on load
  useEffect(() => {
    fetchSnippets();
  }, []);

  const fetchSnippets = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/snippets`);
      setSnippets(res.data);
    } catch (err) {
      console.error('Error fetching snippets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchTerm(q);

    if (!q) {
      fetchSnippets();
      return;
    }

    try {
      const res = await axios.get(`${API_BASE}/search?q=${q}`);
      setSnippets(res.data);
    } catch (err) {
      console.error('Error searching:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.language || !formData.code) {
      alert('Please fill in title, language, and code');
      return;
    }

    try {
      const payload = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : []
      };

      if (editingId) {
        await axios.put(`${API_BASE}/snippets/${editingId}`, payload);
        alert('Snippet updated!');
        setEditingId(null);
      } else {
        await axios.post(`${API_BASE}/snippets`, payload);
        alert('Snippet created!');
      }

      setFormData({ title: '', language: '', code: '', description: '', tags: '' });
      setShowForm(false);
      fetchSnippets();
    } catch (err) {
      alert('Error saving snippet: ' + err.message);
    }
  };

  const handleEdit = (snippet) => {
    setFormData({
      title: snippet.title,
      language: snippet.language,
      code: snippet.code,
      description: snippet.description,
      tags: snippet.tags.join(', ')
    });
    setEditingId(snippet._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this snippet?')) {
      try {
        await axios.delete(`${API_BASE}/snippets/${id}`);
        fetchSnippets();
      } catch (err) {
        alert('Error deleting snippet: ' + err.message);
      }
    }
  };

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const filteredSnippets = searchTerm
    ? snippets
    : snippets;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            📝 Code Snippet Manager
          </h1>
          <p className="text-gray-600 text-lg">
            Save, organize, and manage your code snippets in one place
          </p>
        </div>

        {/* Search & Actions */}
        <div className="flex gap-4 mb-8 flex-col sm:flex-row">
          <input
            type="text"
            placeholder="🔍 Search snippets by title, language, or tags..."
            value={searchTerm}
            onChange={handleSearch}
            className="flex-1 px-6 py-3 rounded-xl border-2 border-gray-300 focus:border-purple-500 focus:outline-none shadow-lg"
          />
          <button
            onClick={() => {
              setShowForm(!showForm);
              if (editingId) setEditingId(null);
              if (showForm) setFormData({ title: '', language: '', code: '', description: '', tags: '' });
            }}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-shadow whitespace-nowrap"
          >
            {showForm ? '✕ Close' : '+ New Snippet'}
          </button>
        </div>

        {/* Create/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              {editingId ? '✏️ Edit Snippet' : '✨ Create New Snippet'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <input
                  type="text"
                  name="title"
                  placeholder="Snippet Title (e.g., React Hook)"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                  required
                />
                <input
                  type="text"
                  name="language"
                  placeholder="Language (e.g., JavaScript, Python)"
                  value={formData.language}
                  onChange={handleInputChange}
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>

              <textarea
                name="code"
                placeholder="Paste your code here..."
                value={formData.code}
                onChange={handleInputChange}
                rows="8"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none font-mono text-sm"
                required
              ></textarea>

              <div className="grid md:grid-cols-2 gap-6">
                <textarea
                  name="description"
                  placeholder="Brief description (optional)"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                ></textarea>
                <input
                  type="text"
                  name="tags"
                  placeholder="Tags (comma-separated, e.g., react, hooks, state)"
                  value={formData.tags}
                  onChange={handleInputChange}
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="px-8 py-3 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
                >
                  {editingId ? '💾 Update Snippet' : '✅ Save Snippet'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData({ title: '', language: '', code: '', description: '', tags: '' });
                    }}
                    className="px-8 py-3 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Snippets List */}
        <div>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              <p className="text-white mt-4">Loading snippets...</p>
            </div>
          ) : filteredSnippets.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <p className="text-2xl text-gray-600 mb-4">📭 No snippets yet</p>
              <p className="text-gray-500">Create your first snippet to get started!</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {filteredSnippets.map(snippet => (
                <div key={snippet._id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow">
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">{snippet.title}</h3>
                        <div className="flex gap-3 items-center flex-wrap">
                          <span className="px-4 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                            {snippet.language}
                          </span>
                          <span className="text-sm text-gray-500">
                            📅 {new Date(snippet.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEdit(snippet)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(snippet._id)}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium transition-colors"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>

                    {snippet.description && (
                      <p className="text-gray-600 mb-4 italic">{snippet.description}</p>
                    )}

                    {snippet.tags.length > 0 && (
                      <div className="flex gap-2 mb-4 flex-wrap">
                        {snippet.tags.map((tag, idx) => (
                          <span key={idx} className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-xs">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg mb-4 font-mono text-sm overflow-x-auto max-h-48 overflow-y-auto">
                      <pre>{snippet.code}</pre>
                    </div>

                    <button
                      onClick={() => copyToClipboard(snippet.code, snippet._id)}
                      className={`px-6 py-2 rounded-lg font-medium transition-colors ${copied === snippet._id
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        }`}
                    >
                      {copied === snippet._id ? '✓ Copied!' : '📋 Copy Code'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}