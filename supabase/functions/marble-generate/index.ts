import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const MARBLE_BASE = "https://api.worldlabs.ai/marble/v1";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const MARBLE_API_KEY = Deno.env.get("MARBLE_API_KEY");
    if (!MARBLE_API_KEY) {
      return new Response(JSON.stringify({ error: "MARBLE_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, operation_id, prompt, display_name } = await req.json();

    if (action === "generate") {
      // Start world generation
      const res = await fetch(`${MARBLE_BASE}/worlds:generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "WLT-Api-Key": MARBLE_API_KEY,
        },
        body: JSON.stringify({
          world_prompt: {
            text_prompt: prompt,
            type: "text",
            disable_recaption: false,
          },
          display_name: display_name || "Spacecraft Design",
          model: "Marble 0.1-plus",
          permission: { public: false },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Marble generate error:", res.status, errText);
        return new Response(JSON.stringify({ error: `Marble API error: ${res.status}`, details: errText }), {
          status: res.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await res.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "poll") {
      if (!operation_id) {
        return new Response(JSON.stringify({ error: "operation_id required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const res = await fetch(`${MARBLE_BASE}/operations/${operation_id}`, {
        headers: { "WLT-Api-Key": MARBLE_API_KEY },
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Marble poll error:", res.status, errText);
        return new Response(JSON.stringify({ error: `Marble API error: ${res.status}` }), {
          status: res.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await res.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action. Use 'generate' or 'poll'" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("marble-generate error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
