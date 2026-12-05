// Envia um e-mail para a equipe quando entra um pedido pelo simulador do site
// (/orcamento/*). Usa o Resend, igual aos e-mails do portal de backup.
//
// Secrets deste projeto:
//   RESEND_API_KEY        chave do Resend (a mesma do portal de backup)
//   AVISO_PEDIDOS_EMAIL   destino(s), separados por vírgula — padrão: contato@delta7tecnologia.com.br
//   AVISO_PEDIDOS_FROM    remetente — padrão: Delta7 Site <notify@delta7tecnologia.com.br>
//
// O visitante só manda o número do pedido; os dados são lidos do banco com a
// service role. Só avisa pedidos com menos de 15 minutos, para não virar spam.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const TIPOS: Record<string, string> = {
  backup: "Backup em Nuvem",
  suporte: "Suporte de TI",
  vm: "Servidores em Nuvem (VMs)",
  servidor: "Locação de Servidores",
};
const ABA: Record<string, string> = {
  backup: "Propostas Backup",
  suporte: "Propostas Suporte TI",
  vm: "Propostas VMs",
  servidor: "Locação de Servidores",
};

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const brl = (n: unknown) => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const soDigitos = (v: unknown) => String(v ?? "").replace(/\D/g, "");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  try {
    const { numero } = await req.json().catch(() => ({}));
    if (typeof numero !== "string" || !/^S\d{6}-[A-Z0-9]{4}$/.test(numero)) return json({ error: "numero invalido" }, 400);

    const RESEND = Deno.env.get("RESEND_API_KEY");
    if (!RESEND) return json({ error: "nao_configurado" }, 503);

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const desde = new Date(Date.now() - 15 * 60_000).toISOString();
    const { data: p, error } = await db
      .from("pedidos_site")
      .select("numero, tipo, nome, empresa, email, whatsapp, cnpj, cidade, obs, resumo, mensal, setup, created_at")
      .eq("numero", numero)
      .gte("created_at", desde)
      .maybeSingle();
    if (error) return json({ error: error.message }, 500);
    if (!p) return json({ ok: false, motivo: "nao_encontrado" }, 404);

    const tipo = TIPOS[p.tipo] ?? p.tipo;
    const plano = (p.resumo as any)?.plano;
    const zap = soDigitos(p.whatsapp);
    const zapLink = zap ? `https://wa.me/${zap.length <= 11 ? "55" + zap : zap}` : "";
    const quando = new Date(p.created_at).toLocaleString("pt-BR", { timeZone: "America/Belem" });

    const linha = (rotulo: string, valor: string) =>
      valor ? `<tr><td style="padding:6px 12px 6px 0;color:#64748b;white-space:nowrap">${rotulo}</td><td style="padding:6px 0;color:#0f172a;font-weight:600">${valor}</td></tr>` : "";

    const html = `
<div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#f1f5f9;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#0f172a;padding:18px 24px">
      <p style="margin:0;color:#f97316;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase">Novo pedido pelo site</p>
      <h1 style="margin:6px 0 0;color:#fff;font-size:20px">${esc(p.empresa || p.nome)}</h1>
    </div>
    <div style="padding:20px 24px">
      <p style="margin:0 0 4px;font-size:28px;font-weight:800;color:#0f172a">${brl(p.mensal)}<span style="font-size:14px;color:#64748b;font-weight:500">/mês</span></p>
      <p style="margin:0 0 16px;color:#64748b">${esc(tipo)}${plano ? " · " + esc(plano) : ""}${Number(p.setup) ? " · + " + brl(p.setup) + " implantação" : ""}</p>
      <table style="border-collapse:collapse;font-size:14px">
        ${linha("Pedido", esc(p.numero))}
        ${linha("Contato", esc(p.nome))}
        ${linha("WhatsApp", zapLink ? `<a href="${zapLink}" style="color:#ea580c">${esc(p.whatsapp)}</a>` : esc(p.whatsapp))}
        ${linha("E-mail", p.email ? `<a href="mailto:${esc(p.email)}" style="color:#ea580c">${esc(p.email)}</a>` : "")}
        ${linha("CNPJ", esc(p.cnpj))}
        ${linha("Cidade", esc(p.cidade))}
        ${linha("Recebido em", esc(quando))}
      </table>
      ${p.obs ? `<p style="margin:16px 0 0;padding:12px;background:#f8fafc;border-left:3px solid #f97316;color:#334155;font-style:italic">"${esc(p.obs)}"</p>` : ""}
      <p style="margin:22px 0 0">
        ${zapLink ? `<a href="${zapLink}" style="display:inline-block;background:#16a34a;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:8px;margin-right:8px">Chamar no WhatsApp</a>` : ""}
        <a href="https://delta7tecnologia.com.br/admin/propostas${p.tipo === "backup" ? "" : p.tipo === "suporte" ? "-suporte" : p.tipo === "vm" ? "-vm" : "-servidores"}" style="display:inline-block;background:#f97316;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:8px">Abrir no painel</a>
      </p>
      <p style="margin:16px 0 0;font-size:12px;color:#94a3b8">No painel: ${esc(ABA[p.tipo] ?? "Propostas")} → Pedidos do site. Mude o status do pedido depois de atender.</p>
    </div>
  </div>
</div>`;

    const texto = [
      `Novo pedido pelo site: ${p.numero}`,
      `${p.empresa || p.nome} — ${brl(p.mensal)}/mês (${tipo}${plano ? " · " + plano : ""})`,
      `Contato: ${p.nome} · WhatsApp: ${p.whatsapp}${p.email ? " · " + p.email : ""}`,
      p.cidade ? `Cidade: ${p.cidade}` : "",
      p.obs ? `Obs.: ${p.obs}` : "",
    ].filter(Boolean).join("\n");

    const para = (Deno.env.get("AVISO_PEDIDOS_EMAIL") || "contato@delta7tecnologia.com.br")
      .split(",").map((s) => s.trim()).filter(Boolean);

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: Deno.env.get("AVISO_PEDIDOS_FROM") || "Delta7 Site <notify@delta7tecnologia.com.br>",
        to: para,
        reply_to: p.email || undefined,
        subject: `🔔 Novo pedido no site: ${p.empresa || p.nome} — ${brl(p.mensal)}/mês (${tipo})`,
        html,
        text: texto,
        headers: { "X-Entity-Ref-ID": p.numero },
      }),
    });
    if (!r.ok) {
      const corpo = await r.text();
      console.error("resend", r.status, corpo);
      return json({ error: "falha_envio", detalhe: corpo }, 502);
    }
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
