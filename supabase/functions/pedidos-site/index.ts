// Lê os pedidos de orçamento feitos nas páginas públicas de Backup em Nuvem e VPS
// (projeto Supabase separado) e permite mudar o status deles.
// Secrets necessários neste projeto:
//   ORCAMENTOS_URL          ex.: https://pmvdhbbpgrhlsdehzdha.supabase.co
//   ORCAMENTOS_SERVICE_KEY  service_role key do projeto dos orçamentos
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const STATUS = ["novo", "em contato", "proposta enviada", "fechado", "perdido"];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const REMOTE_URL = Deno.env.get("ORCAMENTOS_URL");
    const REMOTE_KEY = Deno.env.get("ORCAMENTOS_SERVICE_KEY");
    if (!REMOTE_URL || !REMOTE_KEY) return json({ error: "nao_configurado" }, 503);

    // Só admin ou técnico aprovado deste site
    const auth = req.headers.get("Authorization");
    if (!auth) return json({ error: "Unauthorized" }, 401);
    const local = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: auth } },
    });
    const { data: { user } } = await local.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);
    const { data: pode } = await local.rpc("pode_usar_propostas", { _uid: user.id });
    if (!pode) return json({ error: "Forbidden" }, 403);

    const remote = createClient(REMOTE_URL, REMOTE_KEY, { auth: { persistSession: false } });

    if (req.method === "POST") {
      const { id, status } = await req.json();
      if (typeof id !== "string" || !STATUS.includes(status)) return json({ error: "dados invalidos" }, 400);
      const { error } = await remote.from("orcamentos").update({ status }).eq("id", id);
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }

    const { data, error } = await remote
      .from("orcamentos")
      .select("id, numero, produto, nome, empresa, email, whatsapp, cnpj, cidade, obs, config, mensal, setup, status, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return json({ error: error.message }, 500);
    return json({ pedidos: data ?? [] });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
