'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { getAuthSecrets, addAuthSecret, deleteAuthSecret } from '@/lib/api';
import { ShieldCheck, Plus, Trash2, Copy, CheckCircle2, ShieldAlert, Clock, Search, Link2, X } from 'lucide-react';
import * as OTPAuth from 'otpauth';

function generateTOTP(secretStr) {
  try {
    const totp = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(secretStr.replace(/\s+/g, '').toUpperCase()),
      digits: 6,
      period: 30,
      algorithm: 'SHA1',
    });
    return totp.generate();
  } catch {
    return null;
  }
}

export default function AuthenticatorPage() {
  const searchParams = useSearchParams();

  const [secrets, setSecrets] = useState([]);
  const [codes, setCodes] = useState({});
  const [timeLeft, setTimeLeft] = useState(30);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Temporary auth
  const [tempSecret, setTempSecret] = useState('');
  const [tempCode, setTempCode] = useState(null);
  const [tempCopied, setTempCopied] = useState(false);

  const timerRef = useRef(null);

  // Handle URL shared secret
  useEffect(() => {
    const urlSecret = searchParams.get('secret');
    if (urlSecret) {
      setTempSecret(urlSecret);
    }
  }, [searchParams]);

  useEffect(() => {
    loadSecrets();
  }, []);

  // Generate all codes (saved + temp)
  const generateAllCodes = useCallback((secretsList) => {
    const newCodes = {};
    secretsList.forEach(s => {
      const code = generateTOTP(s.secret);
      newCodes[s.id] = code || 'ERROR';
    });
    setCodes(newCodes);

    // Also regenerate temp code
    if (tempSecret.trim()) {
      const tc = generateTOTP(tempSecret);
      setTempCode(tc);
    }
  }, [tempSecret]);

  // Tick every second
  useEffect(() => {
    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = 30 - (now % 30);
      setTimeLeft(remaining);
      if (remaining === 30) {
        generateAllCodes(secrets);
      }
    };

    generateAllCodes(secrets);
    tick();

    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [secrets, generateAllCodes]);

  // Regenerate temp code when tempSecret changes
  useEffect(() => {
    if (tempSecret.trim().length >= 8) {
      const tc = generateTOTP(tempSecret);
      setTempCode(tc);
    } else {
      setTempCode(null);
    }
  }, [tempSecret]);

  async function loadSecrets() {
    try {
      const data = await getAuthSecrets();
      setSecrets(data.secrets);
    } catch (err) {
      showToast('Failed to load secrets', 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await addAuthSecret(name.trim(), secret.trim());
      showToast('Authenticator added', 'success');
      setShowForm(false);
      setName('');
      setSecret('');
      loadSecrets();
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmDelete() {
    if (!deleteConfirm) return;
    try {
      await deleteAuthSecret(deleteConfirm.id);
      showToast('Authenticator removed', 'success');
      loadSecrets();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleteConfirm(null);
    }
  }

  async function handleCopy(code, id) {
    if (!code || code === 'ERROR') return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      showToast('Code copied!', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Failed to copy', 'error');
    }
  }

  async function handleCopyTempCode() {
    if (!tempCode) return;
    try {
      await navigator.clipboard.writeText(tempCode);
      setTempCopied(true);
      showToast('Code copied!', 'success');
      setTimeout(() => setTempCopied(false), 2000);
    } catch {
      showToast('Failed to copy', 'error');
    }
  }

  function getShareUrl(secretKey, label) {
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    const params = new URLSearchParams({ secret: secretKey });
    if (label) params.set('name', label);
    return `${base}/auth-code?${params.toString()}`;
  }

  async function handleShareLink(s) {
    const url = getShareUrl(s.secret, s.name);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Share link copied!', 'success');
    } catch {
      showToast('Failed to copy link', 'error');
    }
  }

  function showToast(message, type = 'info') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  const progress = (timeLeft / 30) * 100;
  const isUrgent = timeLeft <= 5;

  const filteredSecrets = secrets.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const urlName = searchParams.get('name');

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Authenticator</h1>
          <p className="text-sm text-text-muted mt-1">Manage TOTP 2FA codes — paste a secret to generate live codes.</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setError(''); setName(''); setSecret(''); }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white bg-primary hover:bg-primary-light transition-all shadow-sm active:scale-95 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Secret
        </button>
      </div>

      {/* Temporary / Quick Auth */}
      <div className="bg-surface border border-border rounded-2xl shadow-sm p-5">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-text">Quick Code {urlName && <span className="text-text-muted font-normal">— from shared link: {urlName}</span>}</h2>
        </div>
        <p className="text-xs text-text-muted mb-3">Paste any TOTP secret key below to instantly generate a code — nothing is saved.</p>

        <div className="flex gap-3 items-stretch">
          <div className="flex-1 relative">
            <input
              type="text"
              value={tempSecret}
              onChange={(e) => setTempSecret(e.target.value)}
              placeholder="Paste Base32 secret key here..."
              className="w-full px-4 py-3 rounded-xl bg-surface-light border border-border text-text font-mono text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all pr-10"
            />
            {tempSecret && (
              <button
                onClick={() => { setTempSecret(''); setTempCode(null); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {tempCode && (
            <button
              onClick={handleCopyTempCode}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all cursor-pointer group"
              title="Click to copy"
            >
              <span className={`font-mono text-2xl font-bold tracking-widest ${isUrgent ? 'text-danger' : 'text-text'}`}>
                {tempCode.slice(0, 3)} {tempCode.slice(3)}
              </span>
              <span className={`transition-colors ${tempCopied ? 'text-success' : 'text-text-muted'}`}>
                {tempCopied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Countdown Bar */}
      {(secrets.length > 0 || tempCode) && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-border shadow-sm">
          <Clock className={`w-5 h-5 ${isUrgent ? 'text-danger' : 'text-primary'} transition-colors`} />
          <div className="flex-1 h-2 bg-surface-light rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${isUrgent ? 'bg-danger' : 'bg-primary'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className={`text-sm font-mono font-semibold min-w-[2rem] text-right ${isUrgent ? 'text-danger' : 'text-text-muted'}`}>
            {timeLeft}s
          </span>
        </div>
      )}

      {/* Search + Saved Secrets */}
      {secrets.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved authenticators..."
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface border border-border text-text text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>
      )}

      {/* Secrets Grid */}
      {secrets.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-sm p-12 text-center">
          <ShieldCheck className="w-14 h-14 mx-auto mb-4 text-text-muted opacity-20" />
          <p className="font-medium text-text mb-1">No saved authenticators yet</p>
          <p className="text-sm text-text-muted mb-6">Use Quick Code above for one-time use, or Add Secret to save permanently.</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white font-medium transition-all shadow-sm text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Your First Secret
          </button>
        </div>
      ) : filteredSecrets.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-sm p-8 text-center">
          <Search className="w-10 h-10 mx-auto mb-3 text-text-muted opacity-20" />
          <p className="text-text-muted text-sm">No results for &ldquo;{searchQuery}&rdquo;</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSecrets.map(s => {
            const code = codes[s.id] || '------';
            const displayCode = code !== 'ERROR' ? `${code.slice(0, 3)} ${code.slice(3)}` : 'INVALID';
            const isCopied = copiedId === s.id;

            return (
              <div
                key={s.id}
                className="bg-surface border border-border rounded-2xl shadow-sm p-5 flex flex-col justify-between hover:border-primary/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-text text-sm leading-tight">{s.name}</p>
                      <p className="text-xs text-text-muted mt-0.5">TOTP · 6 digits</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleShareLink(s)}
                      className="p-1.5 rounded-md text-text-muted hover:text-primary hover:bg-primary/10 transition-all"
                      title="Copy share link"
                    >
                      <Link2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm({ id: s.id, name: s.name })}
                      className="p-1.5 rounded-md text-text-muted hover:text-danger hover:bg-danger/10 transition-all"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(code, s.id)}
                  className="flex items-center gap-2 group/code cursor-pointer"
                  title="Click to copy"
                >
                  <span className={`font-mono text-3xl font-bold tracking-widest transition-colors ${
                    code === 'ERROR' ? 'text-danger' : isUrgent ? 'text-danger' : 'text-text'
                  }`}>
                    {displayCode}
                  </span>
                  <span className={`transition-all ${isCopied ? 'text-success' : 'text-text-muted opacity-0 group-hover/code:opacity-100'}`}>
                    {isCopied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Secret Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
             onClick={() => setShowForm(false)}>
          <div
            className="bg-surface border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-text">Add Authenticator</h3>
                <p className="text-sm text-text-muted">Save a TOTP secret key permanently</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Service Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. GitHub, Google, Discord"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-light border border-border text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Secret Key (Base32)</label>
                <input
                  type="text"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="JBSWY3DPEHPK3PXP"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-light border border-border text-text font-mono focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  required
                />
                <p className="text-xs text-text-muted mt-1.5">
                  Found in your service&apos;s 2FA setup page alongside the QR code.
                </p>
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
                  Save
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
            <h3 className="text-xl font-bold text-text mb-2">Remove Authenticator?</h3>
            <p className="text-sm text-text-muted mb-6">
              Remove <span className="font-semibold text-text">{deleteConfirm.name}</span>? You&apos;ll lose this 2FA code generator.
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
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
