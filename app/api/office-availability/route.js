import { createClient } from '@supabase/supabase-js';
import { supabaseKey, supabaseUrl } from '../../os/auth-config';
import { addDays, parisToday, validDay } from '../../location-de-bureaux/dates';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  if (!validDay(from) || !validDay(to) || to < from || to > addDays(from, 61)
    || from < parisToday().slice(0, 7) + '-01' || to > addDays(parisToday(), 400)) {
    return Response.json({ error: 'Période invalide' }, { status: 400, headers });
  }

  const db = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc('gestiag_office_available_days', { from_day: from, through_day: to });
  if (error) return Response.json({ error: 'Calendrier indisponible' }, { status: 503, headers });
  return Response.json({ available: data.map(row => row.day) }, { headers });
}
