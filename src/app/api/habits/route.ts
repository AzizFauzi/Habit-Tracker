import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';

type HabitInsertRequest = {
  title: string;
  frequency: string;
  user_id?: string;
};

export async function GET() {
  const { data, error } = await supabaseServer
    .from('habits')
    .select('*, habit_logs(*)')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  let body: HabitInsertRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { title, frequency, user_id } = body ?? {};

  if (!title || !frequency) {
    return NextResponse.json(
      { error: 'Missing required fields: title and frequency' },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseServer
    .from('habits')
    .insert([{ title, frequency, user_id }])
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}


