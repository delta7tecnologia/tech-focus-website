// Admin > Conteúdo do site: edita textos, fotos, serviços e contatos das páginas públicas.
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, History, Loader2, RotateCcw, Save, Undo2, FileText, Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { PAGINAS, CAMPOS, chaveDe } from '@/conteudo/campos';
import type { Secao } from '@/conteudo/tipos';
import { QK_CONTEUDO, buscarConteudo, valorDe, valorValido } from '@/conteudo/ConteudoProvider';
import { CampoEditor } from '@/conteudo/editores';

const db = supabase as any;
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const AJUDA_FORMATO = (
  <>Nos textos: <code>*palavra*</code> fica <b className="text-primary">laranja</b>, <code>**palavra**</code> fica em <b>negrito</b> e <code>[texto](https://link)</code> vira link.</>
);

const OUTRAS_TELAS = [
  { nome: 'Perguntas frequentes', to: '/admin/faq' },
  { nome: 'Depoimentos', to: '/admin/avaliacoes' },
  { nome: 'Clientes', to: '/admin/clientes' },
  { nome: 'Links úteis', to: '/admin/links' },
  { nome: 'Preços dos simuladores', to: '/admin/propostas' },
];

export default function AdminConteudo() {
  const [params, setParams] = useSearchParams();
  const paginaId = params.get('p') && PAGINAS.some((p) => p.id === params.get('p')) ? params.get('p')! : PAGINAS[0].id;
  const pagina = PAGINAS.find((p) => p.id === paginaId)!;
  const { data: salvos, isLoading, error } = useQuery({ queryKey: QK_CONTEUDO, queryFn: buscarConteudo });
  const [sujas, setSujas] = useState<Record<string, boolean>>({});
  const algumaSuja = Object.values(sujas).some(Boolean);

  useEffect(() => {
    if (!algumaSuja) return;
    const aviso = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', aviso);
    return () => window.removeEventListener('beforeunload', aviso);
  }, [algumaSuja]);

  const trocarPagina = (id: string) => {
    if (algumaSuja && !window.confirm('Há alterações não salvas nesta página. Sair mesmo assim?')) return;
    setSujas({});
    setParams({ p: id });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Conteúdo do site</h1>
          <p className="text-sm text-muted-foreground">Edite textos, fotos, serviços e contatos. As mudanças aparecem no site assim que você salva.</p>
        </div>
        {pagina.rota && (
          <Button variant="outline" asChild>
            <a href={pagina.rota} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-1 h-4 w-4" /> Ver no site</a>
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="lg:hidden">
            <Select value={paginaId} onValueChange={trocarPagina}>
              <SelectTrigger aria-label="Página"><SelectValue /></SelectTrigger>
              <SelectContent>{PAGINAS.map((p) => <SelectItem key={p.id} value={p.id}>{p.titulo}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <nav aria-label="Páginas do site" className="hidden space-y-0.5 lg:block">
            {PAGINAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => trocarPagina(p.id)}
                aria-current={p.id === paginaId ? 'page' : undefined}
                className={cn(
                  'block w-full rounded-md px-3 py-2 text-left text-sm transition-colors',
                  p.id === paginaId ? 'bg-primary/15 font-semibold text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {p.titulo}
              </button>
            ))}
          </nav>
          <div className="rounded-lg border p-3 text-sm">
            <p className="mb-2 font-semibold">Editados em outras telas</p>
            <ul className="space-y-1">
              {OUTRAS_TELAS.map((t) => (
                <li key={t.to}><Link to={t.to} className="text-primary hover:underline">{t.nome}</Link></li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>{AJUDA_FORMATO} Cada seção tem o próprio botão <b>Salvar</b>.</p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : error ? (
            <Card><CardContent className="p-6 text-sm">
              Não foi possível carregar o conteúdo. Se a atualização do banco (tabela <code>site_conteudo</code>) ainda não foi aplicada, peça para aplicar a migração 0009.
            </CardContent></Card>
          ) : (
            pagina.secoes.map((s) => (
              <SecaoEditor
                key={`${paginaId}:${s.id}`}
                secao={s}
                salvos={salvos ?? {}}
                onSuja={(v) => setSujas((x) => (x[s.id] === v ? x : { ...x, [s.id]: v }))}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function SecaoEditor({ secao, salvos, onSuja }: { secao: Secao; salvos: Record<string, unknown>; onSuja: (v: boolean) => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const chaves = Object.keys(secao.campos);
  const atuais = useMemo(
    () => Object.fromEntries(chaves.map((k) => [k, valorDe(salvos, chaveDe(secao.id, k))])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [salvos, secao.id],
  );
  const [rascunho, setRascunho] = useState<Record<string, any>>(atuais);
  const [historico, setHistorico] = useState<string | null>(null);

  useEffect(() => { setRascunho(atuais); }, [atuais]);

  const alteradas = chaves.filter((k) => !igual(rascunho[k], atuais[k]));
  const suja = alteradas.length > 0;
  useEffect(() => { onSuja(suja); }, [suja, onSuja]);

  const salvar = useMutation({
    mutationFn: async () => {
      const gravar: { chave: string; valor: unknown }[] = [];
      const apagar: string[] = [];
      for (const k of alteradas) {
        const campo = secao.campos[k];
        const v = rascunho[k];
        if (!valorValido(campo, v)) throw new Error(`Valor inválido em "${campo.rotulo}".`);
        if (igual(v, campo.padrao)) apagar.push(chaveDe(secao.id, k));
        else gravar.push({ chave: chaveDe(secao.id, k), valor: v });
      }
      if (gravar.length) {
        const { error } = await db.from('site_conteudo').upsert(gravar, { onConflict: 'chave' });
        if (error) throw error;
      }
      if (apagar.length) {
        const { error } = await db.from('site_conteudo').delete().in('chave', apagar);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK_CONTEUDO });
      toast({ title: 'Salvo', description: `"${secao.titulo}" já está atualizado no site.` });
    },
    onError: (e: any) => toast({ title: 'Não foi possível salvar', description: e?.message || 'Tente novamente.', variant: 'destructive' }),
  });

  return (
    <Card className={cn(suja && 'border-primary/60')}>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-lg">{secao.titulo}</CardTitle>
          {secao.dica && <p className="mt-1 text-sm text-muted-foreground">{secao.dica}</p>}
        </div>
        <div className="flex gap-2">
          {suja && (
            <Button variant="ghost" size="sm" onClick={() => setRascunho(atuais)} disabled={salvar.isPending}>
              <Undo2 className="mr-1 h-4 w-4" /> Desfazer
            </Button>
          )}
          <Button size="sm" onClick={() => salvar.mutate()} disabled={!suja || salvar.isPending}>
            {salvar.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />} Salvar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {chaves.map((k) => {
          const campo = secao.campos[k];
          const mudou = !igual(rascunho[k], atuais[k]);
          return (
            <div key={k} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold">
                  {campo.rotulo}
                  {mudou && <span className="ml-2 text-xs font-normal text-primary">alterado, falta salvar</span>}
                </label>
                <div className="flex gap-1">
                  {!igual(rascunho[k], campo.padrao) && (
                    <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setRascunho((r) => ({ ...r, [k]: campo.padrao }))}>
                      <RotateCcw className="mr-1 h-3.5 w-3.5" /> Texto original
                    </Button>
                  )}
                  <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setHistorico(k)}>
                    <History className="mr-1 h-3.5 w-3.5" /> Versões
                  </Button>
                </div>
              </div>
              <CampoEditor campo={campo} valor={rascunho[k]} onChange={(v) => setRascunho((r) => ({ ...r, [k]: v }))} />
              {campo.dica && <p className="text-xs text-muted-foreground">{campo.dica}</p>}
            </div>
          );
        })}
        {suja && (
          <div className="sticky bottom-3 z-10 flex justify-end">
            <Button onClick={() => salvar.mutate()} disabled={salvar.isPending} className="shadow-lg">
              {salvar.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
              Salvar {alteradas.length} {alteradas.length === 1 ? 'alteração' : 'alterações'}
            </Button>
          </div>
        )}
      </CardContent>
      {historico && (
        <Historico
          chave={chaveDe(secao.id, historico)}
          onFechar={() => setHistorico(null)}
          onUsar={(v) => { setRascunho((r) => ({ ...r, [historico]: v })); setHistorico(null); }}
        />
      )}
    </Card>
  );
}

function resumoValor(v: unknown): string {
  if (typeof v === 'string') return v.length > 220 ? `${v.slice(0, 220)}…` : v || '(vazio)';
  if (Array.isArray(v)) return `${v.length} ${v.length === 1 ? 'item' : 'itens'}: ${v.slice(0, 4).map((x) => (typeof x === 'string' ? x : x?.titulo || x?.nome || x?.t || x?.alt || '…')).join(', ')}${v.length > 4 ? '…' : ''}`;
  return JSON.stringify(v).slice(0, 220);
}

function Historico({ chave, onFechar, onUsar }: { chave: string; onFechar: () => void; onUsar: (v: unknown) => void }) {
  const campo = CAMPOS[chave];
  const { data, isLoading } = useQuery({
    queryKey: ['site_conteudo_historico', chave],
    queryFn: async () => {
      const { data, error } = await db
        .from('site_conteudo_historico')
        .select('id,valor,alterado_em')
        .eq('chave', chave)
        .order('alterado_em', { ascending: false })
        .limit(30);
      if (error) throw error;
      return data as { id: number; valor: unknown; alterado_em: string }[];
    },
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>Versões anteriores: {campo?.rotulo}</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">Escolha uma versão para colocar no editor. Ela só vai para o site quando você salvar.</p>
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : !data?.length ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Ainda não há versões anteriores deste campo.</p>
        ) : (
          <ul className="space-y-2">
            {data.map((h) => (
              <li key={h.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Até {new Date(h.alterado_em).toLocaleString('pt-BR')}</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">{resumoValor(h.valor)}</p>
                </div>
                <Button size="sm" variant="outline" disabled={!campo || !valorValido(campo, h.valor)} onClick={() => onUsar(h.valor)}>
                  <FileText className="mr-1 h-4 w-4" /> Usar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
