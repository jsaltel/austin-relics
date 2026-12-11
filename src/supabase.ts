import { createClient } from '@supabase/supabase-js'
import { RELICS, type Relic } from './data/relics'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Relics come from the bundled seed unless VITE_RELICS_SOURCE=supabase (and the table exists). */
const useSupabase = (import.meta.env.VITE_RELICS_SOURCE as string | undefined)?.trim().toLowerCase() === 'supabase'

export const supabase = useSupabase && url && key ? createClient(url, key) : null

type Row = {
  id: string; name: string; category: Relic['category']; opened: string | null; closed_year: number | null
  status: Relic['status'] | null; address: string | null; lng: number; lat: number; story: string; now_there: string
  insider: string | null; image_url: string | null; emoji: string | null; sign_bar: Relic['signBar'] | null; verify: string | null
}

/** Loads relics from Supabase, falling back to bundled seed data on any problem. */
export async function loadRelics(): Promise<{ relics: Relic[]; source: 'supabase' | 'seed' }> {
  if (!supabase) return { relics: RELICS, source: 'seed' }
  try {
    const { data, error } = await supabase.from('relics').select('*')
    if (error || !data || data.length === 0) {
      return { relics: RELICS, source: 'seed' }
    }
    return {
      source: 'supabase',
      relics: (data as Row[]).map((r) => ({
        id: r.id, name: r.name, category: r.category, opened: r.opened ?? undefined, closedYear: r.closed_year ?? undefined,
        status: r.status ?? undefined, address: r.address ?? undefined, coords: [r.lng, r.lat], story: r.story,
        nowThere: r.now_there, insider: r.insider || r.story, image: r.image_url ?? undefined, emoji: r.emoji ?? undefined,
        signBar: r.sign_bar ?? undefined, verify: r.verify ?? undefined,
      })),
    }
  } catch {
    return { relics: RELICS, source: 'seed' }
  }
}
