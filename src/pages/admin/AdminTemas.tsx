import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Palette, TriangleAlert, Moon, Sun, Check, RotateCcw, Monitor } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { QK_CONTEUDO, useTemaConfig } from '@/conteudo/ConteudoProvider';
import {
  CHAVE_TEMA, PRESETS, avisosContraste, configPadrao, hexValido, paleta,
  type ConfigTema, type ModoTema,
} from '@/lib/temaPersonalizado';

const db = supabase as any;

const MODOS: { id: ModoTema; nome: string; desc: string; icon: typeof Sun }[] = [
  { id: 'visitante', nome: 'Visitante escolhe', desc: 'Segue o aparelho e mostra o botão de tema', icon: Monitor },
  { id: 'escuro', nome: 'Sempre escuro', desc: 'Fixa para todos, sem botão', icon: Moon },
  { id: 'claro', nome: 'Sempre claro', desc: 'Fixa para todos, sem botão', icon: Sun },
];

const Cor = ({ rotulo, valor, onChange }: { rotulo: string; valor: string; onChange: (v: string) => void }) => {
  const [txt, setTxt] = useState(valor);
  useEffect(() => setTxt(valor), [valor]);
  return (
    <label className="flex items-center gap-3 text-sm">
      <input
        type="color"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        aria-label={rotulo}
        className="h-9 w-12 cursor-pointer rounded border border-border bg-transparent p-0.5"
      />
      <span className="flex-1">{rotulo}</span>
      <input
        value={txt}
        onChange={(e) => {
          const v = e.target.value.trim();
          setTxt(v);
          if (hexValido(v)) onChange(v.toLowerCase());
        }}
        spellCheck={false}
        maxLength={7}
        className="w-24 rounded border border-border bg-background px-2 py-1 font-mono text-xs"
      />
    </label>
  );
};

const Previa = ({ cfg, modo }: { cfg: ConfigTema; modo: 'escuro' | 'claro' }) => (
  <div
    style={paleta(modo, cfg) as React.CSSProperties}
    className="overflow-hidden rounded-xl border border-d7-line bg-d7-bg font-inter text-d7-fg"
  >
    <div className="flex items-center justify-between border-b border-d7-line bg-d7-bg2 px-4 py-2.5 text-xs">
      <b>Delta7</b>
      <span className="flex gap-3 text-d7-soft"><span>Serviços</span><span>Planos</span><span className="text-d7-orange-t">Contato</span></span>
    </div>
    <div className="space-y-3 p-4">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-d7-orange-t">Suporte de TI</span>
      <h4 className="text-lg font-bold leading-tight">TI que não para a sua empresa</h4>
      <p className="text-xs text-d7-muted">Monitoramento, backup e atendimento rápido em Paragominas.</p>
      <div className="flex gap-2">
        <span className="rounded-lg bg-d7-orange px-3 py-1.5 text-xs font-semibold text-white">Pedir orçamento</span>
        <span className="rounded-lg border border-d7-line2 bg-d7-card2 px-3 py-1.5 text-xs text-d7-soft">Saiba mais</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {['Backup', 'Servidores'].map((t) => (
          <div key={t} className="rounded-lg border border-d7-line bg-d7-card p-3 text-xs">
            <b>{t}</b>
            <p className="mt-1 text-d7-muted">A partir de R$ 199</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AdminTemas = () => {
  const salvo = useTemaConfig();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [cfg, setCfg] = useState<ConfigTema>(() => salvo ?? configPadrao());
  const [sujo, setSujo] = useState(false);

  // Quando o tema salvo chega do banco, mostra ele (a não ser que já haja edição em andamento).
  useEffect(() => { if (!sujo) setCfg(salvo ?? configPadrao()); }, [salvo, sujo]);

  const muda = (f: (c: ConfigTema) => ConfigTema) => { setCfg((c) => ({ ...f(c), preset: undefined })); setSujo(true); };
  const avisos = useMemo(() => avisosContraste(cfg), [cfg]);

  const salvar = useMutation({
    mutationFn: async () => {
      const { error } = await db.from('site_conteudo').upsert([{ chave: CHAVE_TEMA, valor: cfg }], { onConflict: 'chave' });
      if (error) throw error;
    },
    onSuccess: () => {
      setSujo(false);
      qc.invalidateQueries({ queryKey: QK_CONTEUDO });
      toast({ title: 'Tema salvo', description: 'O site já usa as novas cores.' });
    },
    onError: (e: any) => toast({ title: 'Não foi possível salvar', description: e?.message, variant: 'destructive' }),
  });

  const restaurar = useMutation({
    mutationFn: async () => {
      const { error } = await db.from('site_conteudo').delete().eq('chave', CHAVE_TEMA);
      if (error) throw error;
    },
    onSuccess: () => {
      setSujo(false);
      setCfg(configPadrao());
      qc.invalidateQueries({ queryKey: QK_CONTEUDO });
      toast({ title: 'Tema original restaurado' });
    },
    onError: (e: any) => toast({ title: 'Não foi possível restaurar', description: e?.message, variant: 'destructive' }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Palette className="h-6 w-6 text-primary" /> Temas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha as cores do site, da Área Técnica e deste painel. Mudou, conferiu na prévia, salvou: vale para todos os visitantes.
        </p>
      </div>

      <Card><CardContent className="space-y-3 p-5">
        <h2 className="font-semibold">Modelos prontos</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {PRESETS.map((p) => {
            const ativo = cfg.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => { setCfg((c) => ({ ...c, ...p.cfg, preset: p.id })); setSujo(true); }}
                className={`rounded-lg border p-3 text-left text-sm transition-colors hover:border-primary ${ativo ? 'border-primary ring-1 ring-primary' : 'border-border'}`}
              >
                <div className="mb-2 flex h-8 overflow-hidden rounded">
                  <span className="flex-1" style={{ background: p.cfg.escuro.fundo }} />
                  <span className="flex-1" style={{ background: p.cfg.claro.fundo }} />
                  <span className="flex-1" style={{ background: p.cfg.acento }} />
                </div>
                <span className="flex items-center gap-1">{ativo && <Check className="h-3.5 w-3.5 text-primary" />}{p.nome}</span>
              </button>
            );
          })}
        </div>
      </CardContent></Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="space-y-6">
          <Card><CardContent className="space-y-4 p-5">
            <h2 className="font-semibold">Cores</h2>
            <Cor rotulo="Cor de destaque (botões e links)" valor={cfg.acento} onChange={(v) => muda((c) => ({ ...c, acento: v }))} />
            <div className="space-y-3 border-t border-border pt-3">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground"><Moon className="h-3.5 w-3.5" /> Modo escuro</p>
              <Cor rotulo="Fundo" valor={cfg.escuro.fundo} onChange={(v) => muda((c) => ({ ...c, escuro: { ...c.escuro, fundo: v } }))} />
              <Cor rotulo="Texto" valor={cfg.escuro.texto} onChange={(v) => muda((c) => ({ ...c, escuro: { ...c.escuro, texto: v } }))} />
            </div>
            <div className="space-y-3 border-t border-border pt-3">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground"><Sun className="h-3.5 w-3.5" /> Modo claro</p>
              <Cor rotulo="Fundo" valor={cfg.claro.fundo} onChange={(v) => muda((c) => ({ ...c, claro: { ...c.claro, fundo: v } }))} />
              <Cor rotulo="Texto" valor={cfg.claro.texto} onChange={(v) => muda((c) => ({ ...c, claro: { ...c.claro, texto: v } }))} />
            </div>
          </CardContent></Card>

          <Card><CardContent className="space-y-3 p-5">
            <h2 className="font-semibold">Modo do site</h2>
            {MODOS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { setCfg((c) => ({ ...c, modo: m.id })); setSujo(true); }}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm hover:border-primary ${cfg.modo === m.id ? 'border-primary ring-1 ring-primary' : 'border-border'}`}
              >
                <m.icon className="h-4 w-4 shrink-0" />
                <span><b className="block">{m.nome}</b><span className="text-xs text-muted-foreground">{m.desc}</span></span>
              </button>
            ))}
          </CardContent></Card>
        </div>

        <div className="space-y-4">
          {avisos.length > 0 && (
            <div role="alert" className="space-y-1 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              {avisos.map((a) => (
                <p key={a.onde + a.texto} className="flex gap-2"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /><span><b>{a.onde}:</b> {a.texto}</span></p>
              ))}
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <div><p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Prévia escuro</p><Previa cfg={cfg} modo="escuro" /></div>
            <div><p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Prévia claro</p><Previa cfg={cfg} modo="claro" /></div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => salvar.mutate()} disabled={salvar.isPending || !sujo}>
              {salvar.isPending ? 'Salvando…' : 'Salvar tema'}
            </Button>
            <Button variant="outline" onClick={() => restaurar.mutate()} disabled={restaurar.isPending || (!salvo && !sujo)}>
              <RotateCcw className="mr-2 h-4 w-4" /> Voltar ao original
            </Button>
            {sujo && <span className="text-xs text-muted-foreground">Alterações ainda não salvas</span>}
          </div>
          <p className="text-xs text-muted-foreground">
            Só o texto e as cores mudam. Fotos e logotipos continuam os mesmos; se uma logo some em algum fundo, troque-a em Conteúdo.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminTemas;
