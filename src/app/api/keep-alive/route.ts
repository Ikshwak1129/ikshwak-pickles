import { connection } from 'next/server';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export async function GET() {
  await connection();

  if (!isSupabaseConfigured || !supabase) {
    return Response.json(
      { ok: false, error: 'Supabase client is not configured.' },
      { status: 500 }
    );
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('id')
      .limit(1);

    if (error) {
      return Response.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return Response.json(
      {
        ok: true,
        checked: data?.length ?? 0,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unexpected keep-alive error.';
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
