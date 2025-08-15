import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';

type ToggleRequest = {
  habit_id: string;
  date: string; // YYYY-MM-DD
};

export async function POST(request: Request) {
  let body: ToggleRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { habit_id, date } = body ?? {};
  if (!habit_id || !date) {
    return NextResponse.json({ error: 'Missing required fields: habit_id and date' }, { status: 400 });
  }

  const { data: existing, error: selectError } = await supabaseServer
    .from('habit_logs')
    .select('*')
    .eq('habit_id', habit_id)
    .eq('date', date)
    .maybeSingle();

  if (selectError && selectError.code !== 'PGRST116') {
    // PGRST116: No rows found for maybeSingle
    return NextResponse.json({ error: selectError.message }, { status: 500 });
  }

  if (existing) {
    const { data, error } = await supabaseServer
      .from('habit_logs')
      .update({ completed: !existing.completed })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data);
  }

  const { data, error } = await supabaseServer
    .from('habit_logs')
    .insert([{ habit_id, date, completed: true }])
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}




