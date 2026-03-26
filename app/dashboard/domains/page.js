'use client';

import { useState, useEffect } from 'react';
import { getAllDomains, createDomain, updateDomain, deleteDomain } from '@/lib/api';
import { Globe, Plus, Edit2, Trash2, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function DomainsPage() {
  const [domains, setDomains] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingDomain, setEditingDomain] = useState(null);
  const [domainInput, setDomainInput] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadDomains();
  }, []);

  async function loadDomains() {
    try {
      const data = await getAllDomains();
      setDomains(data.domains);
    } catch (err) {
      showToast('Failed to load domains', 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      if (editingDomain) {
        await updateDomain(editingDomain.id, { domain: domainInput });
        showToast('Domain updated', 'success');
      } else {
        await createDomain(domainInput);
        showToast('Domain added', 'success');
      }
      setShowForm(false);
      setEditingDomain(null);
      setDomainInput('');
      loadDomains();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleActive(domain) {
    try {
      await updateDomain(domain.id, { is_active: !domain.is_active });
      showToast(`Domain ${domain.is_active ? 'deactivated' : 'activated'}`, 'success');
      loadDomains();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function confirmDelete() {
    if (!deleteConfirm) return;
    try {
      await deleteDomain(deleteConfirm.id);
      showToast('Domain deleted', 'success');
      loadDomains();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleteConfirm(null);
    }
  }

  function handleEdit(domain) {
    setEditingDomain(domain);
    setDomainInput(domain.domain);
    setShowForm(true);
  }

  function showToast(message, type = 'info') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium shadow-xl border animate-slide-up ${
          toast.type === 'success' ? 'bg-success/10 border-success/20 text-success' :
          toast.type === 'error' ? 'bg-danger/10 border-danger/20 text-danger' :
          'bg-surface-light border-border text-text'
        }`}>
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Domain Management</h1>
          <p className="text-sm text-text-muted mt-1">Configure accepted domains for the email generator.</p>
        </div>
        <button
          onClick={() => {
            setEditingDomain(null);
            setDomainInput('');
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white bg-primary hover:bg-primary-light transition-all shadow-sm active:scale-95 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Domain
        </button>
      </div>

      {/* Info bar */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-text-muted text-sm flex items-start sm:items-center gap-3">
        <Globe className="w-5 h-5 text-primary flex-shrink-0" />
        <p>
          Domains listed here are available in the generator dropdown. Only <strong>active</strong> domains are shown to users. Note: You must properly configure Cloudflare Email Routing for these domains.
        </p>
      </div>

      {/* Domains Table */}
      <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-light/50">
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider">Domain</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider">Created</th>
                <th className="px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {domains.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-muted">
                    <Globe className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    No domains configured yet
                  </td>
                </tr>
              ) : (
                domains.map(d => (
                  <tr key={d.id} className="hover:bg-surface-light transition-colors group">
                    <td className="px-6 py-4 text-sm text-text-muted">{d.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-text font-mono">{d.domain}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleActive(d)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                          d.is_active
                            ? 'bg-success/10 text-success border-success/30 hover:bg-success/20'
                            : 'bg-surface-light text-text-muted border-border hover:bg-border'
                        }`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${d.is_active ? 'bg-success' : 'bg-text-muted'}`} />
                        {d.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {new Date(d.created_at + 'Z').toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(d)}
                          className="p-2 rounded-md text-text-muted hover:text-primary hover:bg-primary/10 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm({ id: d.id, domain: d.domain })}
                          className="p-2 rounded-md text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Domain Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
             onClick={() => setShowForm(false)}>
          <div
            className="bg-surface border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-text mb-4">
              {editingDomain ? 'Edit Domain' : 'Add Domain'}
            </h3>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Domain Name</label>
                <input
                  type="text"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-light border border-border text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  required
                  autoFocus
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-surface-light border border-border text-text font-medium hover:bg-border transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white font-medium transition-colors shadow-sm cursor-pointer"
                >
                  {editingDomain ? 'Save Changes' : 'Add Domain'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
             onClick={() => setDeleteConfirm(null)}>
          <div
            className="bg-surface border border-border rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-slide-up text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-full bg-danger/10 text-danger flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-text mb-2">Delete Domain?</h3>
            <p className="text-sm text-text-muted mb-6">
              Are you sure you want to delete <span className="text-danger font-mono font-medium">{deleteConfirm.domain}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-light border border-border text-text font-medium hover:bg-border transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-danger text-white font-medium hover:bg-danger/90 transition-colors shadow-sm cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
