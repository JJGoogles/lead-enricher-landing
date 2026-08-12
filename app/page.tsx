'use client'

import { useState } from 'react'
import Link from 'next/link'

const curlExample = `curl -X POST https://your-api.onrender.com/api/enrich \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: le_your_api_key" \\
  -d '{"domain": "stripe.com"}'`

const responseExample = `{
  "status": "success",
  "domain": "stripe.com",
  "title": "Stripe | Financial Infrastructure",
  "emails_found": ["support@stripe.com"],
  "social_links": {
    "linkedin": "https://linkedin.com/company/stripe",
    "twitter": "https://twitter.com/stripe"
  },
  "tech_stack": ["React", "Next.js", "Cloudflare"],
  "whois": {
    "registrar": "MarkMonitor",
    "created": "2009-09-23",
    "expires": "2025-09-23"
  },
  "lead_score": 92
}`

const features = [
  {
    icon: '✉',
    title: 'Email Extraction',
    description: 'Automatically surface contact emails from any domain homepage with smart deduplication.',
  },
  {
    icon: '⚙',
    title: 'Tech Stack Detection',
    description: 'Identify the tools and frameworks a company uses — React, Shopify, HubSpot, and more.',
  },
  {
    icon: '🔗',
    title: 'WHOIS + Social Links',
    description: 'Get domain registration data alongside LinkedIn, Twitter, and other social profiles.',
  },
]

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    enrichments: '50 enrichments / mo',
    features: ['Email extraction', 'Lead score', 'API access'],
    cta: 'Get Free Key',
    plan: 'free',
    highlighted: false,
  },
  {
    name: 'Starter',
    price: '$29',
    period: '/mo',
    enrichments: '1,000 enrichments / mo',
    features: ['Everything in Free', 'Tech stack detection', 'Social links'],
    cta: 'Start Starter',
    plan: 'starter',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$79',
    period: '/mo',
    enrichments: '5,000 enrichments / mo',
    features: ['Everything in Starter', 'WHOIS data', 'Priority support'],
    cta: 'Go Pro',
    plan: 'pro',
    highlighted: true,
  },
  {
    name: 'Business',
    price: '$199',
    period: '/mo',
    enrichments: 'Unlimited enrichments',
    features: ['Everything in Pro', 'Dedicated support', 'SLA guarantee'],
    cta: 'Go Business',
    plan: 'business',
    highlighted: false,
  },
]

export default function HomePage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [freeEmail, setFreeEmail] = useState('')
  const [freeLoading, setFreeLoading] = useState(false)
  const [freeSuccess, setFreeSuccess] = useState(false)

  async function handlePaidPlan(plan: string) {
    const email = prompt('Enter your email to continue:')
    if (!email) return
    setLoading(plan)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, email }),
      })
      const { url } = await res.json()
      window.location.href = url
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  async function handleFreePlan(e: React.FormEvent) {
    e.preventDefault()
    if (!freeEmail) return
    setFreeLoading(true)
    try {
      const res = await fetch('/api/free-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: freeEmail }),
      })
      if (res.ok) {
        setFreeSuccess(true)
      } else {
        alert('Something went wrong. Please try again.')
      }
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setFreeLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="font-bold text-lg text-emerald-400">LeadEnricher</span>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-sm text-slate-400 hover:text-slate-100 transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-slate-400 hover:text-slate-100 transition-colors">Pricing</a>
            <Link href="/dashboard" className="text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-4 py-2 rounded-lg transition-colors">
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-24 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block bg-emerald-500/10 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full mb-6 border border-emerald-500/20">
            Simple REST API · No SDK required
          </div>
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Enrich any lead<br />
            <span className="text-emerald-400">in seconds</span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 leading-relaxed">
            One API call returns emails, tech stack, social links, WHOIS data, and a lead score for any domain.
            Plug it into your sales pipeline today.
          </p>
          <div className="flex items-center justify-center gap-4">
            <a
              href="#pricing"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-8 py-3 rounded-lg text-lg transition-colors"
            >
              Get API Key
            </a>
            <a
              href="#example"
              className="border border-slate-700 hover:border-slate-500 text-slate-300 font-semibold px-8 py-3 rounded-lg text-lg transition-colors"
            >
              See Example
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-16 bg-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">Everything you need to qualify leads fast</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code Example */}
      <section id="example" className="px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">One request. Rich data.</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
              <div className="bg-slate-700/50 px-4 py-2 text-xs text-slate-400 font-mono border-b border-slate-700">
                Request
              </div>
              <pre className="p-4 text-sm text-emerald-300 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {curlExample}
              </pre>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
              <div className="bg-slate-700/50 px-4 py-2 text-xs text-slate-400 font-mono border-b border-slate-700">
                Response
              </div>
              <pre className="p-4 text-sm text-slate-300 font-mono overflow-x-auto leading-relaxed">
                {responseExample}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-6 py-16 bg-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-4">Simple pricing</h2>
          <p className="text-center text-slate-400 mb-12">Start free. Scale as you grow.</p>
          <div className="grid md:grid-cols-4 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl p-6 border flex flex-col ${
                  plan.highlighted
                    ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500'
                    : 'bg-slate-800 border-slate-700'
                }`}
              >
                {plan.highlighted && (
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">Most Popular</div>
                )}
                <h3 className="font-bold text-white text-lg">{plan.name}</h3>
                <div className="mt-2 mb-1">
                  <span className="text-3xl font-bold text-white">{plan.price}</span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
                <div className="text-xs text-emerald-400 font-semibold mb-4">{plan.enrichments}</div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-slate-300 flex items-center gap-2">
                      <span className="text-emerald-400">✓</span> {f}
                    </li>
                  ))}
                </ul>
                {plan.plan === 'free' ? (
                  freeSuccess ? (
                    <div className="text-center text-emerald-400 text-sm font-semibold py-2">
                      Check your email!
                    </div>
                  ) : (
                    <form onSubmit={handleFreePlan} className="flex flex-col gap-2">
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={freeEmail}
                        onChange={(e) => setFreeEmail(e.target.value)}
                        required
                        className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={freeLoading}
                        className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
                      >
                        {freeLoading ? 'Sending...' : plan.cta}
                      </button>
                    </form>
                  )
                ) : (
                  <button
                    onClick={() => handlePaidPlan(plan.plan)}
                    disabled={loading === plan.plan}
                    className={`font-semibold py-2 rounded-lg text-sm transition-colors disabled:opacity-50 ${
                      plan.highlighted
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-900'
                        : 'bg-slate-700 hover:bg-slate-600 text-white'
                    }`}
                  >
                    {loading === plan.plan ? 'Redirecting...' : plan.cta}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-slate-500">
          <span className="font-semibold text-emerald-400">LeadEnricher</span>
          <div className="flex gap-6">
            <Link href="/dashboard" className="hover:text-slate-300 transition-colors">Dashboard</Link>
            <a href={`${process.env.NEXT_PUBLIC_API_URL}/docs`} className="hover:text-slate-300 transition-colors">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
