import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

export async function GET() {
  try {
    const { data, error } = await supabaseServer
      .from('games')
      .select('*')
      .order('registration_started_at', { ascending: false })
      .limit(1)
      .single()

    if (error || !data) {
      console.error('Game state error:', error)
      return NextResponse.json({ error: error?.message || 'Game not found' }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (e: any) {
    console.error('STATE API FATAL:', e)
    return NextResponse.json({ error: e?.message || 'Internal' }, { status: 500 })
  }
}
