/**
 * Tino AI gateway for Cloudflare Workers.
 * Store OPENAI_API_KEY with: npx wrangler secret put OPENAI_API_KEY
 * Optional vars: OPENAI_MODEL, APP_ORIGIN
 */
const corsHeaders = (origin, allowed) => ({
  "Access-Control-Allow-Origin": origin === allowed ? origin : allowed,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});

export default {
  async fetch(request, env) {
    const allowed = env.APP_ORIGIN || "https://micheleaugelli3-cpu.github.io";
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin, allowed);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") {
      return Response.json({ error: "Metodo non consentito." }, { status: 405, headers });
    }
    if (origin && origin !== allowed) {
      return Response.json({ error: "Origine non autorizzata." }, { status: 403, headers });
    }
    if (!env.OPENAI_API_KEY) {
      return Response.json({ error: "Tino IA non è ancora configurato sul server." }, { status: 503, headers });
    }

    try {
      const body = await request.json();
      const message = String(body.message || "").trim().slice(0, 1500);
      const shifts = Array.isArray(body.shifts) ? body.shifts.slice(-120) : [];
      if (!message) return Response.json({ error: "Messaggio vuoto." }, { status: 400, headers });

      const context = shifts.map(s =>
        "- " + String(s.date || "") + ": " + String(s.hours || 0) + " ore, " +
        String(s.type || "turno") + (s.cantiere ? ", cantiere " + String(s.cantiere) : "")
      ).join("\n");

      const instructions = [
        "Sei Tino, l'assistente vocale amichevole e simpatico di TurniApp Pro.",
        "Rispondi sempre in italiano, in modo naturale, breve e pratico, adatto a essere letto ad alta voce.",
        "Puoi aiutare a capire turni, ore e cantieri usando esclusivamente il contesto fornito.",
        "Non inventare dati: se il contesto non contiene una busta paga, uno stipendio o un dato richiesto, dillo chiaramente.",
        "Non dichiarare di aver modificato il calendario: le modifiche sono gestite separatamente dall'app e richiedono conferma.",
        "Se ti chiedono di aggiungere, spostare o cancellare turni, spiega che puoi farlo tramite i comandi vocali dell'app con conferma."
      ].join(" ");

      const input = "Dati turni disponibili (ultimi registrati):\n" + (context || "Nessun turno disponibile.") +
        "\n\nRichiesta dell'utente: " + message;

      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.2-sol",
          instructions,
          input,
          max_output_tokens: 220
        })
      });

      const data = await upstream.json();
      if (!upstream.ok) {
        return Response.json({ error: "Il servizio IA ha restituito un errore. Controlla configurazione e credito API." }, { status: 502, headers });
      }
      let answer = data.output_text || "";
      if (!answer && Array.isArray(data.output)) {
        answer = data.output.flatMap(item => item.content || [])
          .filter(part => part.type === "output_text")
          .map(part => part.text || "").join("\n");
      }
      if (!answer) answer = "Non sono riuscito a formulare una risposta. Puoi ripetere?";
      return Response.json({ answer }, { headers });
    } catch (error) {
      return Response.json({ error: "Non riesco a contattare il servizio IA in questo momento." }, { status: 500, headers });
    }
  }
};
