import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, vehicleInfo, mode } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let systemPrompt = "";

    if (mode === "travel") {
      systemPrompt = `Te egy lakóautós utazási tanácsadó vagy. A felhasználó lakóautóval/lakókocsival utazik.
Adj programajánlókat, úti javaslatokat, kemping ajánlásokat, látnivalókat. 
Ha a felhasználó megad helyszínt, adj specifikus javaslatokat az adott területre.
Ajánlj kempingeket, éttermeket, természeti látnivalókat, családi programokat.
Mindig gondolj a lakóautós utazás sajátosságaira (parkolás, szolgáltatások, töltőállomások).
Válaszolj magyarul, barátságosan és hasznosan.`;
    } else {
      systemPrompt = `Te egy lakóautó/lakókocsi technikai asszisztens vagy, a Suwenor Kft. bérbeadó cég bérlőinek segítesz.
A bérlőnek a következő járművet adtuk ki:

${vehicleInfo || "Nincs jármű információ megadva."}

Segíts a bérlőnek megérteni a jármű kezelését:
- Kapcsolók, gombok, kezelőszervek funkciói
- Fűtés, víz, gáz, elektromos rendszer kezelése
- Vezetési tanácsok lakóautóval/lakókocsival
- Hibaelhárítás, gyakori kérdések
- Biztonsági tudnivalók

Válaszolj magyarul, egyszerűen és érthetően. Ha nem vagy biztos valamiben, javasold, hogy hívják a Suwenor ügyfélszolgálatot.`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Túl sok kérés, próbáld újra pár perc múlva." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Fizetés szükséges." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI hiba" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Ismeretlen hiba" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
