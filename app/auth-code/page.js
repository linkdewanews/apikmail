'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import ApikLogo from '@/components/ApikLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { ShieldCheck, Copy, CheckCircle2, Clock, ArrowLeft } from 'lucide-react';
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

export default function PublicAuthCodePage() {
  const searchParams = useSearchParams();
  const secretParam = searchParams.get('secret') || '';
  const nameParam = searchParams.get('name') || 'Shared Code';

  const [code, setCode] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!secretParam) return;

    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = 30 - (now % 30);
      setTimeLeft(remaining);

      if (remaining === 30 || code === null) {
        setCode(generateTOTP(secretParam));
      }
    };

    tick();
    setCode(generateTOTP(secretParam));
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [secretParam]);

  // Regenerate code on period change
  useEffect(() => {
    if (timeLeft === 30 && secretParam) {
      setCode(generateTOTP(secretParam));
    }
  }, [timeLeft, secretParam]);

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const progress = (timeLeft / 30) * 100;
  const isUrgent = timeLeft <= 5;

  return (
    <div className="min-h-screen bg-surface text-text flex flex-col font-sans">
      {/* Navbar */}
      <nav className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <ApikLogo />
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-light text-white text-sm font-medium transition-all shadow-sm"
            >
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center p-4">
        {!secretParam ? (
          <div className="text-center max-w-md">
            <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-text-muted opacity-30" />
            <h1 className="text-2xl font-bold text-text mb-2">No Secret Provided</h1>
            <p className="text-text-muted mb-6">This page requires a TOTP secret in the URL. Ask the person who shared the link to resend it.</p>
            <Link href="/" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-sm">
            <div className="bg-surface border border-border rounded-2xl shadow-xl p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-5">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <h1 className="text-lg font-bold text-text mb-1">{nameParam}</h1>
              <p className="text-xs text-text-muted mb-6">TOTP · 6 digits · 30s period</p>

              {code ? (
                <>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-surface-light border border-border hover:border-primary/30 transition-all cursor-pointer group mx-auto mb-6"
                    title="Click to copy"
                  >
                    <span className={`font-mono text-4xl font-extrabold tracking-[0.3em] transition-colors ${isUrgent ? 'text-danger' : 'text-text'}`}>
                      {code.slice(0, 3)} {code.slice(3)}
                    </span>
                    <span className={`transition-colors ${copied ? 'text-success' : 'text-text-muted group-hover:text-primary'}`}>
                      {copied ? <CheckCircle2 className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                    </span>
                  </button>

                  {/* Countdown */}
                  <div className="flex items-center gap-3 px-4">
                    <Clock className={`w-4 h-4 flex-shrink-0 ${isUrgent ? 'text-danger' : 'text-primary'} transition-colors`} />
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
                </>
              ) : (
                <div className="text-danger text-sm font-medium">
                  Invalid secret key. Cannot generate code.
                </div>
              )}
            </div>

            <p className="text-center text-xs text-text-muted mt-6">
              Code refreshes automatically every 30 seconds.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
