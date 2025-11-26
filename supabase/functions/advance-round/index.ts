// deno-lint-ignore-file no-explicit-any
// advance-round: aktif round’un süresini kontrol eder; bitti ise bir sonrakini başlatır.

import { createClient } from "jsr:@supabase/supabase-js@2";

// === Ortam Değişkenleri ===
const SUPABASE_URL = Deno.env.get("URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SR_KEY")!;
const GAME_IDS =
  (Deno.env.get("GAME_IDS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const ROUND_STARTS_COL = Deno.env.get("ROUND_STARTS_COL") ?? "starts_at";
const ROUND_ENDS_COL = Deno.env.get("ROUND_ENDS_COL") ?? "ends_at";
const ROUND_STATUS_COL = Deno.env.get("ROUND_STATUS_COL") ?? "status";
const CRON_KEY = Deno.env.get("CRON_KEY") ?? "";
const DEFAULT_DURATION = 30 * 60; // 30 dk
const MIN_DURATION = 300; // 5 dk alt sınır

// === CORS yardımcı ===
const corsHeaders = () => ({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, x-cron-key, content-type",
});

Deno.serve(async (req) => {
  // === OPTIONS istekleri ===
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders() });
  }

  // === Kimlik Doğrulama ===
  const auth = req.headers.get("authorization")?.replace(/^bearer\s+/i, "") ?? "";
  const api = req.headers.get("apikey") ?? "";
  const cron = req.headers.get("x-cron-key") ?? "";

  const isAuthorized =
    auth === SERVICE_ROLE_KEY ||
    api === SERVICE_ROLE_KEY ||
    (CRON_KEY && cron === CRON_KEY);

  if (!isAuthorized) {
    return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json", ...corsHeaders() },
    });
  }

  // === Supabase client ===
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const results: any[] = [];
  try {
    for (const gameId of GAME_IDS) {
      // Aktif round'u bul
      const { data: active, error: selErr } = await supabase
        .from("rounds")
        .select("*")
        .eq("game_id", gameId)
        .order(ROUND_STARTS_COL, { ascending: false })
        .limit(1)
        .maybeSingle();

      if (selErr) throw selErr;

      const now = Math.floor(Date.now() / 1000);

      if (!active) {
        // İlk round yoksa başlat
        const { error: insErr } = await supabase.from("rounds").insert({
          game_id: gameId,
          [ROUND_STARTS_COL]: new Date().toISOString(),
          [ROUND_ENDS_COL]: new Date(Date.now() + DEFAULT_DURATION * 1000).toISOString(),
          [ROUND_STATUS_COL]: "active",
          round_no: 1,
        });
        if (insErr) throw insErr;

        results.push({ gameId, action: "seeded" });
        continue;
      }

      // Süresi dolmuş mu kontrol et
      const endsAt = Math.floor(new Date(active[ROUND_ENDS_COL]).getTime() / 1000);
      if (now >= endsAt) {
        const nextDuration = Math.max(Math.floor(DEFAULT_DURATION / 2), MIN_DURATION);

        // Mevcut round’u tamamla
        await supabase
          .from("rounds")
          .update({ [ROUND_STATUS_COL]: "completed" })
          .eq("id", active.id);

        // Yeni round başlat
        const { error: insErr } = await supabase.from("rounds").insert({
          game_id: gameId,
          [ROUND_STARTS_COL]: new Date().toISOString(),
          [ROUND_ENDS_COL]: new Date(Date.now() + nextDuration * 1000).toISOString(),
          [ROUND_STATUS_COL]: "active",
          round_no: (active.round_no ?? 1) + 1,
        });
        if (insErr) throw insErr;

        results.push({ gameId, action: "advanced" });
      } else {
        results.push({ gameId, action: "still_active" });
      }
    }

    return new Response(
      JSON.stringify({ ok: true, diag: results }),
      { headers: { "content-type": "application/json", ...corsHeaders() } },
    );
  } catch (err) {
    console.error("advance-round error:", err);
    return new Response(
      JSON.stringify({ ok: false, error: err.message, diag: results }),
      { status: 500, headers: { "content-type": "application/json", ...corsHeaders() } },
    );
  }
});
