'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

interface Props {
  apiKey: string | null
  usage: { count: number; limit: number; plan: string } | null
}

const planLabels: Record<string, string> = {
  free: 'Free',
  starter: 'Starter',
  pro: 'Pro',
  business: 'Business',
}

export default function DashboardClient({ apiKey, usage }: Props) {
  const [email, setEmail] = useState('')
  const [magicSent, setMagicSent] = useState(false)
  const [magicLoading, setMagicLoading] = useState(false)
  const [keyVisible, setKeyVisible] = useState(false)
  const [copied, setCopied] = useState(false)

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setMagicLoading(true)
    const supabase = createClient()
    await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    setMagicSent(true)
    setMagicLoading(false)
  }

  async function copyKey() {
    if (!apiKey) return
    await navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const usagePct = usage ? Math.min((usage.count / usage.limit) * 100, 100) : 0

  // Not authenticated
  if (!apiKey && !usage) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <Link href="/" className="text-emerald-400 font-bold text-lg block mb-8">
            ← LeadEnricher
          </Link>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-8">
            <h1 className="text-2xl font-bold text-white mb-2">Sign in</h1>
            <p className="text-slate-400 text-sm mb-6">
              We&apos;ll send a magic link to your email.
            </p>
            {magicSent ? (
              <div className="text-center">
                <div className="text-4xl mb-4">✉</div>
                <p className="text-emerald-400 font-semibold">Check your inbox</p>
                <p className="text-slate-400 text-sm mt-2">Click the link in the email to sign in.</p>
              </div>
            ) : (
              <form onSubmit={sendMagicLink} className="flex flex-col gap-3">
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={magicLoading}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {magicLoading ? 'Sending...' : 'Send Magic Link'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-emerald-400">LeadEnricher</Link>
          <span className="text-sm text-slate-400">Dashboard</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-6">
        <h1 className="text-3xl font-bold text-white">Your Dashboard</h1>

        {/* API Key */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">API Key</h2>
          <div className="flex items-center gap-3">
            <code className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 font-mono text-sm text-slate-300 truncate">
              {keyVisible ? apiKey : apiKey?.replace(/./g, '•')}
            </code>
            <button
              onClick={() => setKeyVisible((v) => !v)}
              className="text-xs text-slate-400 hover:text-slate-200 border border-slate-700 px-3 py-3 rounded-lg transition-colors whitespace-nowrap"
            >
              {keyVisible ? 'Hide' : 'Show'}
            </button>
            <button
              onClick={copyKey}
              className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-3 py-3 rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Pass this as the <code className="text-emerald-400">X-API-Key</code> header with every request.
          </p>
        </div>

        {/* Usage */}
        {usage && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Usage this month</h2>
              <span className="text-sm font-semibold text-white">
                {usage.count.toLocaleString()} / {usage.limit === 999999 ? '∞' : usage.limit.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2.5 mb-2">
              <div
                className={`h-2.5 rounded-full transition-all ${usagePct >= 90 ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">Resets on the 1st of each month</p>
          </div>
        )}

        {/* Plan */}
        {usage && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Current Plan</h2>
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-lg">{planLabels[usage.plan] ?? usage.plan}</span>
                {usage.plan !== 'free' && (
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">Active</span>
                )}
              </div>
            </div>
            {usage.plan !== 'business' && (
              <a
                href="/#pricing"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
              >
                Upgrade
              </a>
            )}
          </div>
        )}

        {/* Quick start */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Quick Start</h2>
          <pre className="bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm text-emerald-300 font-mono overflow-x-auto whitespace-pre-wrap">
{`curl -X POST ${process.env.NEXT_PUBLIC_API_URL}/api/enrich \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ${apiKey}" \\
  -d '{"domain": "example.com"}'`}
          </pre>
          <div className="mt-4">
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-emerald-400 hover:text-emerald-300 underline transition-colors"
            >
              View full API documentation →
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
