'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Lock,
  LogOut,
  Power,
  RefreshCw,
  Upload,
} from 'lucide-react';
import type { AggregateResults } from '@/lib/validation';

interface OverviewResponse {
  config: {
    id: number;
    poll_status: 'open' | 'closed';
    start_time: string | null;
    end_time: string | null;
    results_visibility: 'after_vote' | 'always_hidden' | 'public';
    require_token: boolean;
    updated_at: string;
  };
  results: AggregateResults;
  students: {
    total: number;
    used: number;
    remaining: number;
  };
}

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [importMode, setImportMode] = useState<'generate' | 'hashes'>('generate');
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [generatedCsv, setGeneratedCsv] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthenticated(false);
        setOverview(null);
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        setActionMessage(err.message || 'Failed to load admin overview.');
        return;
      }
      const data = (await res.json()) as OverviewResponse;
      setAuthenticated(true);
      setOverview(data);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        setAuthError(err.message || 'Invalid password.');
        return;
      }
      setPassword('');
      await loadOverview();
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setOverview(null);
  };

  const updateConfig = async (patch: Record<string, unknown>) => {
    setActionMessage(null);
    const res = await fetch('/api/admin/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      setActionMessage(err.message || 'Failed to update settings.');
      return;
    }
    setActionMessage('Settings updated.');
    await loadOverview();
  };

  const handleImport = async (e: FormEvent) => {
    e.preventDefault();
    setImporting(true);
    setActionMessage(null);
    setGeneratedCsv(null);
    try {
      const res = await fetch('/api/admin/students/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: importMode, text: importText }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        imported?: number;
        rejectedCount?: number;
        generatedTokens?: Array<{ rollNumber: string; token: string }>;
      };
      if (!res.ok) {
        setActionMessage(data.message || 'Import failed.');
        return;
      }
      setActionMessage(
        `Processed ${data.imported ?? 0} valid rows (${data.rejectedCount ?? 0} rejected).`
      );
      if (data.generatedTokens && data.generatedTokens.length > 0) {
        const csv = [
          'roll_number,one_time_token',
          ...data.generatedTokens.map((t) => `${t.rollNumber},${t.token}`),
        ].join('\n');
        setGeneratedCsv(csv);
      }
      await loadOverview();
    } finally {
      setImporting(false);
    }
  };

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stadium-black text-stadium-muted">
        Checking admin session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="bracket-frame w-full max-w-md border border-stadium-neon/40 bg-stadium-charcoal/95 p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-stadium-neon/50 bg-stadium-neon/10 text-stadium-neon">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-3xl tracking-[0.06em] text-white">
                ADMIN LOGIN
              </h1>
              <p className="font-condensed text-xs uppercase tracking-[0.2em] text-stadium-muted">
                JNTU Cricket Poll Organizer Console
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block font-condensed text-xs font-bold uppercase tracking-[0.18em] text-stadium-muted"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full border border-white/20 bg-stadium-black px-3.5 py-2.5 text-white outline-none focus:border-stadium-neon"
              />
            </div>

            {authError && (
              <p className="border border-stadium-red/50 bg-red-950/30 px-3 py-2 text-xs text-red-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full border border-stadium-neon bg-stadium-neon py-2.5 font-display text-2xl tracking-[0.08em] text-stadium-black hover:bg-stadium-lime disabled:opacity-60"
            >
              {loggingIn ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-stadium-muted hover:text-stadium-lime"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to poll
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stadium-neon/25 pb-5">
        <div>
          <Link
            href="/"
            className="mb-2 inline-flex items-center gap-1.5 font-condensed text-xs font-bold uppercase tracking-[0.2em] text-stadium-muted hover:text-stadium-lime"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Poll
          </Link>
          <h1 className="font-display text-4xl tracking-[0.06em] text-white sm:text-5xl">
            ADMIN DASHBOARD
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loadingOverview}
            className="inline-flex items-center gap-1.5 border border-stadium-neon/40 bg-stadium-charcoal px-3 py-2 font-mono text-xs text-stadium-lime hover:bg-stadium-neon/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href="/api/admin/export"
            className="inline-flex items-center gap-1.5 border border-stadium-neon/60 bg-stadium-neon/15 px-3 py-2 font-mono text-xs font-bold text-stadium-lime hover:bg-stadium-neon/25"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 border border-red-400/40 bg-stadium-charcoal px-3 py-2 font-mono text-xs text-red-300 hover:bg-red-950/30"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="mb-6 border border-stadium-neon/40 bg-stadium-neon/10 px-4 py-2.5 text-sm text-stadium-lime">
          {actionMessage}
        </div>
      )}

      {overview && (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="border border-white/15 bg-stadium-charcoal p-4">
              <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-stadium-muted">
                Total Votes
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-white">
                {overview.results.totalVotes}
              </p>
            </div>
            <div className="border border-stadium-neon/40 bg-stadium-charcoal p-4">
              <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-stadium-lime">
                YES
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-stadium-lime">
                {overview.results.counts.YES}
              </p>
              <p className="font-mono text-xs text-stadium-muted">
                {overview.results.percentages.YES}%
              </p>
            </div>
            <div className="border border-stadium-red/40 bg-stadium-charcoal p-4">
              <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                NO
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-red-400">
                {overview.results.counts.NO}
              </p>
              <p className="font-mono text-xs text-stadium-muted">
                {overview.results.percentages.NO}%
              </p>
            </div>
            <div className="border border-white/15 bg-stadium-charcoal p-4">
              <p className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-stadium-muted">
                Tokens Used
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-white">
                {overview.students.used}
                <span className="text-base text-stadium-muted">
                  /{overview.students.total}
                </span>
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="border border-white/15 bg-stadium-charcoal p-5 sm:p-6">
            <h2 className="mb-4 font-display text-2xl tracking-[0.06em] text-white">
              POLL CONTROLS
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <button
                type="button"
                onClick={() =>
                  void updateConfig({
                    poll_status:
                      overview.config.poll_status === 'open' ? 'closed' : 'open',
                  })
                }
                className={[
                  'flex items-center justify-center gap-2 border-2 px-4 py-3 font-condensed text-sm font-bold uppercase tracking-[0.18em]',
                  overview.config.poll_status === 'open'
                    ? 'border-stadium-neon bg-stadium-neon/15 text-stadium-lime'
                    : 'border-red-400 bg-red-950/30 text-red-300',
                ].join(' ')}
              >
                <Power className="h-4 w-4" />
                Status: {overview.config.poll_status.toUpperCase()} (Toggle)
              </button>

              <button
                type="button"
                onClick={() =>
                  void updateConfig({
                    require_token: !overview.config.require_token,
                  })
                }
                className="border border-white/20 bg-stadium-night px-4 py-3 font-condensed text-sm font-bold uppercase tracking-[0.18em] text-white hover:border-stadium-neon"
              >
                Token Check: {overview.config.require_token ? 'ON' : 'OFF'}
              </button>

              <select
                value={overview.config.results_visibility}
                onChange={(e) =>
                  void updateConfig({ results_visibility: e.target.value })
                }
                aria-label="Results visibility"
                className="border border-white/20 bg-stadium-night px-4 py-3 font-condensed text-sm font-bold uppercase tracking-[0.15em] text-white outline-none focus:border-stadium-neon"
              >
                <option value="after_vote">Results: After Vote</option>
                <option value="always_hidden">Results: Always Hidden</option>
                <option value="public">Results: Public</option>
              </select>
            </div>
          </div>

          {/* Import Roll Numbers / Tokens */}
          <div className="border border-white/15 bg-stadium-charcoal p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl tracking-[0.06em] text-white">
                  IMPORT ELIGIBLE STUDENTS
                </h2>
                <p className="text-xs text-stadium-muted">
                  Only CinePoll-valid roll numbers are accepted. Existing students are never overwritten.
                </p>
              </div>
              <div className="flex border border-white/15 bg-stadium-night p-1">
                <button
                  type="button"
                  onClick={() => setImportMode('generate')}
                  className={`px-3 py-1 font-mono text-xs ${
                    importMode === 'generate'
                      ? 'bg-stadium-neon text-stadium-black font-bold'
                      : 'text-stadium-muted'
                  }`}
                >
                  Auto-Generate Tokens
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('hashes')}
                  className={`px-3 py-1 font-mono text-xs ${
                    importMode === 'hashes'
                      ? 'bg-stadium-neon text-stadium-black font-bold'
                      : 'text-stadium-muted'
                  }`}
                >
                  roll,token_hash CSV
                </button>
              </div>
            </div>

            <form onSubmit={handleImport} className="space-y-4">
              <textarea
                rows={6}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={
                  importMode === 'generate'
                    ? '24VD1A6601\n24VD1A6602\n24VD1A0501'
                    : '24VD1A6601,<64-char-sha256-hash-or-raw-token>'
                }
                className="w-full border border-white/20 bg-stadium-black p-3 font-mono text-xs text-white placeholder:text-stadium-muted/45 outline-none focus:border-stadium-neon sm:text-sm"
              />
              <button
                type="submit"
                disabled={importing || !importText.trim()}
                className="inline-flex items-center gap-2 border border-stadium-neon bg-stadium-neon px-5 py-2.5 font-display text-xl tracking-[0.08em] text-stadium-black hover:bg-stadium-lime disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {importing ? 'IMPORTING...' : 'IMPORT STUDENTS'}
              </button>
            </form>

            {generatedCsv && (
              <div className="mt-5 border border-stadium-neon/40 bg-stadium-black p-4">
                <p className="mb-2 text-xs font-semibold text-stadium-lime">
                  One-time tokens generated (save now — only SHA-256 hashes are stored in Supabase):
                </p>
                <textarea
                  readOnly
                  rows={5}
                  value={generatedCsv}
                  className="w-full border border-white/10 bg-stadium-night p-2.5 font-mono text-xs text-white"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
