import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// Lo llama Vercel una vez por día (ver vercel.json) para que Supabase vea
// actividad y no pause el proyecto del plan gratis.
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  // Si hay CRON_SECRET en Vercel, solo acepta llamadas del cron de Vercel
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // Consulta mínima: no trae datos, solo toca la base
  const { error } = await supabase.from('waitlist').select('id', { head: true }).limit(1)

  if (error) {
    console.error('Keepalive Supabase error:', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
  return NextResponse.json({ ok: true, at: new Date().toISOString() })
}
