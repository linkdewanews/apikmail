'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getDomains, getEmails, getEmailDetail } from '@/lib/api';
import { Mail, Dices, Settings2, Copy, CheckCircle2, RefreshCw, X, Inbox, ChevronDown } from 'lucide-react';

export default function DashboardPage() {
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('');
  const [prefix, setPrefix] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [mode, setMode] = useState('random'); // 'random' or 'custom'
  const [toast, setToast] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const intervalRef = useRef(null);

  // Load domains
  useEffect(() => {
    getDomains().then(data => {
      setDomains(data.domains);
      if (data.domains.length > 0) setSelectedDomain(data.domains[0]);
    }).catch(console.error);
  }, []);

  // Auto refresh
  const fetchInbox = useCallback(async () => {
    if (!generatedEmail) return;
    setRefreshing(true);
    setRefreshCount(c => c + 1);
    try {
      const data = await getEmails(generatedEmail);
      setEmails(data.emails);
    } catch (err) {
      console.error('Failed to fetch inbox:', err);
    } finally {
      // Small delay so spinner is visible for at least a moment
      setTimeout(() => setRefreshing(false), 300);
    }
  }, [generatedEmail]);

  useEffect(() => {
    if (generatedEmail) fetchInbox();
  }, [generatedEmail, fetchInbox]);

  useEffect(() => {
    if (autoRefresh && generatedEmail) {
      intervalRef.current = setInterval(fetchInbox, 5000);
      return () => clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [autoRefresh, generatedEmail, fetchInbox]);

  function generateRandom() {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  function handleGenerate() {
    let emailPrefix;
    if (mode === 'random') {
      emailPrefix = generateRandom();
    } else {
      if (!prefix.trim()) {
        showToast('Please enter a custom prefix', 'error');
        return;
      }
      emailPrefix = prefix.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    }
    const email = `${emailPrefix}@${selectedDomain}`;
    setGeneratedEmail(email);
    setEmails([]);
    setSelectedEmail(null);
    showToast(`Email ready: ${email}`, 'success');
  }

  async function handleCopy() {
    if (!generatedEmail) return;
    try {
      await navigator.clipboard.writeText(generatedEmail);
      setCopied(true);
      showToast('Copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Failed to copy', 'error');
    }
  }

  async function handleEmailClick(email) {
    try {
      const data = await getEmailDetail(email.id);
      setSelectedEmail(data.email);
    } catch (err) {
      showToast('Failed to load email', 'error');
    }
  }

  function showToast(message, type = 'info') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'Z');
    return d.toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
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

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Dashboard</h1>
          <p className="text-sm text-text-muted mt-1">Generate and manage your temporary email addresses.</p>
        </div>
      </div>

      {/* Email Generator Component */}
      <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6 text-text font-semibold">
            <Mail className="w-5 h-5 text-primary" />
            <h3>Email Generator</h3>
          </div>

          <div className="flex gap-2 mb-5 p-1 bg-surface-light border border-border rounded-lg inline-flex">
            <button
              onClick={() => setMode('random')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === 'random' ? 'bg-surface shadow-sm text-text' : 'text-text-muted hover:text-text'
              }`}
            >
              <Dices className="w-4 h-4" /> Random
            </button>
            <button
              onClick={() => setMode('custom')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === 'custom' ? 'bg-surface shadow-sm text-text' : 'text-text-muted hover:text-text'
              }`}
            >
              <Settings2 className="w-4 h-4" /> Custom
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            {mode === 'custom' && (
              <input
                id="custom-prefix"
                type="text"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                placeholder="prefix"
                className="flex-1 px-4 py-2.5 rounded-xl bg-surface-light border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-text"
              />
            )}

            <div className="relative flex-1 md:flex-none md:w-48">
              <select
                id="domain-selector"
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="w-full appearance-none px-4 py-2.5 pr-10 rounded-xl bg-surface-light border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-text cursor-pointer"
              >
                {domains.map(d => (
                  <option key={d} value={d}>@{d}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
            </div>

            <button
              id="generate-button"
              onClick={handleGenerate}
              className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white font-medium transition-all shadow-sm active:scale-[0.98] cursor-pointer"
            >
              Generate
            </button>
          </div>

          {generatedEmail && (
            <div className="mt-6 p-1 rounded-xl bg-gradient-to-r from-primary/20 to-accent/20">
              <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface">
                <div className="font-mono text-lg text-text font-medium truncate select-all">
                  {generatedEmail}
                </div>
                <button
                  id="copy-button"
                  onClick={handleCopy}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    copied
                      ? 'bg-success/10 text-success'
                      : 'bg-surface-light text-text hover:bg-border border border-border'
                  }`}
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inbox Component */}
      {generatedEmail && (
        <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col h-[500px]">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-surface-light/30">
            <div className="flex items-center gap-2 font-semibold text-text">
              <Inbox className="w-5 h-5 text-primary" />
              <h2>Received Messages</h2>
              {emails.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                  {emails.length}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-4">
              <label className="hidden sm:flex items-center gap-2 text-sm text-text-muted cursor-pointer hover:text-text transition-colors">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary/50 cursor-pointer"
                />
                Auto-refresh (5s)
              </label>
              
              <button
                onClick={fetchInbox}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-text-muted hover:text-text hover:bg-surface-light transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-primary' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto relative">
            {/* Auto refresh progress bar */}
            {autoRefresh && (
              <div className="absolute top-0 left-0 w-full h-0.5 bg-transparent overflow-hidden z-10">
                <div 
                  key={refreshCount} 
                  className="h-full bg-primary/40 animate-progress"
                />
              </div>
            )}

            {emails.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-text-muted p-6">
                <div className="relative mb-6">
                  {/* Radar ping animation behind the mail icon */}
                  {autoRefresh && (
                    <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                  )}
                  <Mail className="w-12 h-12 opacity-40 relative z-10 text-primary" />
                </div>
                <p className="font-medium text-text">Inbox is empty</p>
                <p className="text-sm mt-1 text-center max-w-sm">
                  Waiting for incoming messages to <span className="font-mono text-text">{generatedEmail}</span>
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {emails.map(email => (
                  <button
                    key={email.id}
                    onClick={() => handleEmailClick(email)}
                    className={`w-full text-left p-4 sm:p-6 transition-all focus:outline-none group cursor-pointer animate-highlight ${
                      selectedEmail?.id === email.id ? 'bg-primary/5 border-l-2 border-primary' : 'hover:bg-surface-light border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
                      <p className="font-semibold text-text truncate pr-4">{email.sender}</p>
                      <span className="text-xs font-medium text-text-muted whitespace-nowrap">
                        {formatDate(email.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-text-muted truncate group-hover:text-text transition-colors">
                      {email.subject ? email.subject : <span className="italic opacity-50">No Subject</span>}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Email Detail Modal */}
      {selectedEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
             onClick={() => setSelectedEmail(null)}>
          <div
            className="bg-surface border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-border flex items-start justify-between bg-surface-light/50">
              <div className="min-w-0 pr-4">
                <h3 className="text-xl font-semibold text-text mb-2 break-words">
                  {selectedEmail.subject || '(No Subject)'}
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-muted mt-1">
                  <p>From: <span className="font-medium text-text">{selectedEmail.sender}</span></p>
                  <p>To: <span className="font-medium text-text">{selectedEmail.email_address}</span></p>
                  <p>{formatDate(selectedEmail.created_at)}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedEmail(null)}
                className="p-2 -mr-2 rounded-lg text-text-muted hover:text-text hover:bg-border transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto bg-surface-light p-4 sm:p-6">
              {selectedEmail.html_body ? (
                <div className="bg-white rounded-xl shadow-inner border border-gray-200 overflow-hidden text-black h-full min-h-[400px]">
                  <iframe
                    srcDoc={selectedEmail.html_body}
                    className="w-full h-full min-h-[400px] border-0"
                    sandbox="allow-same-origin"
                    title="Email content"
                  />
                </div>
              ) : (
                <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 h-full min-h-[400px]">
                  <pre className="whitespace-pre-wrap text-sm text-text font-mono leading-relaxed">
                    {selectedEmail.text_body || 'This email has no content.'}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
