import { createClient } from '@/lib/supabase/server'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return <DashboardClient apiKey={null} usage={null} />
  }

  const { data: apiKey } = await supabase
    .from('api_keys')
    .select('key, plan, usage_count, usage_limit')
    .eq('email', user.email!)
    .eq('is_active', true)
    .single()

  return (
    <DashboardClient
      apiKey={apiKey?.key ?? null}
      usage={
        apiKey
          ? { count: apiKey.usage_count, limit: apiKey.usage_limit, plan: apiKey.plan }
          : null
      }
    />
  )
}
