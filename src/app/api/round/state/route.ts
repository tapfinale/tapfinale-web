import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !service) {
      return NextResponse.json(
        { ok: false, error: "Missing Supabase environment variables" },
        { status: 500 }
      );
    }

    const admin = createClient(url, service, { auth: { persistSession: false } });

    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get("gameId") || process.env.DEFAULT_GAME_ID;

    if (!gameId) {
      return NextResponse.json({ ok: false, error: "gameId required" }, { status: 400 });
    }

    const { data: activeRound, error } = await admin
      .from("rounds")
      .select("*")
      .eq("game_id", gameId)
      .eq("is_active", true)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    if (!activeRound) {
      return NextResponse.json({ ok: true, activeRound: null });
    }

    const started = new Date(activeRound.started_at).getTime();
    const endsAt = started + activeRound.duration_sec * 1000;
    const remain_sec = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));

    return NextResponse.json({
      ok: true,
      gameId,
      activeRound: {
        id: activeRound.id,
        index: activeRound.index,
        duration_sec: activeRound.duration_sec,
        started_at: activeRound.started_at,
        remain_sec,
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message ?? "round-state-failed" },
      { status: 500 }
    );
  }
}
