import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

function generateApiKey(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
  return `le_${hex}`
}

export async function POST(req: NextRequest) {
  const { email } = await req.json()

  if (!email) {
    return NextResponse.json({ error: 'Email required' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // Check if they already have a key
  const { data: existing } = await supabase
    .from('api_keys')
    .select('key')
    .eq('email', email)
    .single()

  if (!existing) {
    const key = generateApiKey()
    await supabase.from('api_keys').insert({
      key,
      email,
      plan: 'free',
      usage_count: 0,
      usage_limit: 50,
      is_active: true,
    })
  }

  // Send magic link so they can access their dashboard
  await supabase.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_URL}/auth/callback`,
  })

  return NextResponse.json({ ok: true })
}
