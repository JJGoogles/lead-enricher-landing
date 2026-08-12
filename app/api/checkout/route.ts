import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const PRICE_MAP: Record<string, string | undefined> = {
  starter: process.env.STRIPE_PRICE_STARTER,
  pro: process.env.STRIPE_PRICE_PRO,
  business: process.env.STRIPE_PRICE_BUSINESS,
}

export async function POST(req: NextRequest) {
  const { plan, email } = await req.json()
  const priceId = PRICE_MAP[plan]

  if (!plan || !email || !priceId) {
    return NextResponse.json({ error: 'Invalid plan or email' }, { status: 400 })
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    customer_email: email,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { plan, email },
    success_url: `${process.env.NEXT_PUBLIC_URL}/dashboard?success=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_URL}/#pricing`,
  })

  return NextResponse.json({ url: session.url })
}
