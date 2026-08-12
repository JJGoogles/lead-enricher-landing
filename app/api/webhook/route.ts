import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServiceClient } from '@/lib/supabase/server'

const PLAN_LIMITS: Record<string, number> = {
  starter: 1000,
  pro: 5000,
  business: 999999,
}

function generateApiKey(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
  return `le_${hex}`
}

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const email = session.metadata?.email
    const plan = session.metadata?.plan

    if (!email || !plan || !PLAN_LIMITS[plan]) {
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
    }

    const supabase = createServiceClient()
    const key = generateApiKey()

    await supabase.from('api_keys').upsert(
      {
        key,
        email,
        plan,
        usage_count: 0,
        usage_limit: PLAN_LIMITS[plan],
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: session.subscription as string,
        is_active: true,
      },
      { onConflict: 'email' }
    )

    await supabase.auth.admin.inviteUserByEmail(email)
  }

  return NextResponse.json({ received: true })
}
