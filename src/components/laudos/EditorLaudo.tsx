import CnpjInput from '@/components/CnpjInput';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, Camera, CheckCircle2, ChevronLeft, ChevronRight, Circle, Eye, FileDown, Link2, Loader2,
  Lock, Plus, Save, ShieldCheck, Trash2, X,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import SignaturePad from '@/components/tech/reports/SignaturePad';
import SignatureLinksManager from '@/components/tech/reports/SignatureLinksManager';
import { detectExternalProvider } from '@/components/tech/UploadOrLinkInput';
import { getDocumentVersion, normalizeSignatureHistory } from '@/utils/reportSignatures';
import {
  CRITICIDADES, ESTADO_LINHAS, ESTADOS_ATEND, FINALIDADES, LACRE_OPCOES, PARECERES, SOFTWARE_LINHAS, STATUS_ATEND, TIPOS_EQUIP,
  deLinha, laudoVazio, pendencias, podeEmitir, problemaVazio, recVazia, resultado, type Laudo, type LinhaLaudo, type TipoLaudo,
} from './modelo';
import { carregarFotos, empresasConhecidas, fotoDeArquivo, salvarLaudo, type Eu, type Foto } from './api';
import { montarLaudoPdf, nomeArquivoLaudo } from './pdf';
import { Campo, COR_SITUACAO, Opcoes, Secao, campoCls } from './ui';

const PASSOS: Record<TipoLaudo, { t: string; d: string }[]> = {
  atendimento: [
    { t: 'Identificação', d: 'Cliente, equipamento e técnico' },
    { t: 'Triagem', d: 'Estado, lacre e acessórios' },
    { t: 'Diagnóstico', d: 'Testes, causa e peças' },
    { t: 'Evidências', d: 'Fotos do atendimento' },
    { t: 'Conclusão', d: 'Status, assinaturas e emissão' },
  ],
  equipamento: [
    { t: 'Identificação', d: 'Cliente, equipamento e uso' },
    { t: 'Hardware e software', d: 'Inspeção dos componentes' },
    { t: 'Estado e problemas', d: 'Condição geral e falhas' },
    { t: 'Parecer', d: 'Conclusão e recomendações' },
    { t: 'Evidências', d: 'Fotos do equipamento' },
    { t: 'Assinaturas', d: 'Assinar e emitir' },
  ],
};

export default function EditorLaudo({ linha: linhaInicial, tipo, eu, onVoltar }: {
  linha: LinhaLaudo | null;
  tipo: TipoLaudo;
  eu: Eu;
  onVoltar: (mudou: boolean) => void;
}) {
  const { toast } = useToast();
  const [linha, setLinha] = useState<LinhaLaudo | null>(linhaInicial);
  const [laudo, setLaudo] = useState<Laudo>(() => (linhaInicial ? deLinha(linhaInicial) : laudoVazio(tipo, eu.nome)));
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [carregandoFotos, setCarregandoFotos] = useState(!!linhaInicial);
  const [passo, setPasso] = useState(1);
  const [salvando, setSalvando] = useState<null | 'rascunho' | 'emitir' | 'auto'>(null);
  const [sujo, setSujo] = useState(false);
  const [autoSalvo, setAutoSalvo] = useState<Date | null>(null);
  const [previa, setPrevia] = useState<{ url: string; nome: string } | null>(null);
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const [confirmarEmissao, setConfirmarEmissao] = useState(false);
  const [empresas, setEmpresas] = useState<string[]>([]);
  const [linkFoto, setLinkFoto] = useState('');
  const mudouRef = useRef(false);
  const inputFotos = useRef<HTMLInputElement>(null);

  const passos = PASSOS[laudo.tipo];
  const emitido = !!linha && !linha.is_draft;
  const dono = !linha || linha.created_by === eu.id;
  const podeConteudo = emitido ? eu.podeEditarEmitidos : (dono && eu.podeCriar) || eu.podeEditarEmitidos;
  const podeAssinar = dono || eu.podeEditarEmitidos;
  const versao = getDocumentVersion(normalizeSignatureHistory(linha?.signature_history));
  const pend = pendencias(laudo, fotos.length);
  const obrigatoriasFaltando = pend.filter((p) => p.obrigatoria && !p.ok);

  useEffect(() => { empresasConhecidas().then(setEmpresas).catch(() => {}); }, []);
  useEffect(() => {
    if (!linhaInicial) return;
    carregarFotos(linhaInicial.photos).then(setFotos).finally(() => setCarregandoFotos(false));
  }, [linhaInicial]);

  const set = useCallback((p: Partial<Laudo>) => { setLaudo((l) => ({ ...l, ...p })); setSujo(true); }, []);
  const setFotosSujo = (f: Foto[]) => { setFotos(f); setSujo(true); };

  const salvar = async (modo: 'rascunho' | 'emitir' | 'auto') => {
    if (carregandoFotos) return;
    setSalvando(modo);
    try {
      const nova = await salvarLaudo({ linha, laudo, fotos, emitir: modo === 'emitir', eu });
      setLinha(nova);
      setLaudo(deLinha(nova));
      setSujo(false);
      mudouRef.current = true;
      if (modo === 'auto') setAutoSalvo(new Date());
      else toast({
        title: modo === 'emitir' ? 'Laudo emitido' : emitido ? 'Alterações salvas' : 'Rascunho salvo',
        description: modo === 'emitir' ? `${nova.report_number} já pode ser validado pelo QR.` : nova.report_number,
      });
      return nova;
    } catch (e: any) {
      if (modo !== 'auto') toast({ title: 'Não foi possível salvar', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setSalvando(null);
    }
  };

  // Salvamento automático do rascunho a cada 30 s, quando houve mudança
  const salvarRef = useRef(salvar);
  salvarRef.current = salvar;
  useEffect(() => {
    if (emitido || !podeConteudo) return;
    const t = setInterval(() => {
      if (sujo && !salvando && laudo.companyName.trim()) salvarRef.current('auto');
    }, 30_000);
    return () => clearInterval(t);
  }, [emitido, podeConteudo, sujo, salvando, laudo.companyName]);

  const abrirPrevia = async (salva?: LinhaLaudo) => {
    // Logo após emitir, o estado ainda não atualizou: usa a linha que acabou de voltar do banco.
    const ln = salva ?? linha;
    const lau = salva ? deLinha(salva) : laudo;
    setGerandoPdf(true);
    try {
      const doc = await montarLaudoPdf({
        laudo: lau,
        numero: ln?.report_number || 'PRÉVIA',
        emissao: ln?.generated_at || new Date().toISOString(),
        hash: ln?.integrity_hash || '',
        rascunho: !ln || ln.is_draft,
        versao: getDocumentVersion(normalizeSignatureHistory(ln?.signature_history)),
        revisoes: ln?.form_data?.revisoes,
        fotos: fotos.map((f) => ({ dataUrl: f.dataUrl, caption: f.caption, external: f.external, url: f.url, provider: f.provider })),
      });
      const url = URL.createObjectURL(doc.output('blob'));
      setPrevia({ url, nome: nomeArquivoLaudo(ln?.report_number || 'previa', lau.companyName) });
    } catch (e: any) {
      toast({ title: 'Não foi possível gerar o PDF', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setGerandoPdf(false);
    }
  };

  const emitir = async () => {
    setConfirmarEmissao(false);
    const nova = await salvar('emitir');
    if (nova) abrirPrevia(nova);
  };

  const addFotos = async (files: FileList | null) => {
    if (!files) return;
    const novas: Foto[] = [];
    for (const f of Array.from(files)) {
      if (f.size > 5 * 1024 * 1024) { toast({ title: 'Foto muito grande', description: `${f.name} passa de 5 MB.`, variant: 'destructive' }); continue; }
      novas.push(await fotoDeArquivo(f));
    }
    setFotosSujo([...fotos, ...novas]);
    if (inputFotos.current) inputFotos.current.value = '';
  };
  const addLink = () => {
    const u = linkFoto.trim();
    if (!/^https?:\/\//i.test(u)) { toast({ title: 'Link inválido', description: 'Precisa começar com http:// ou https://', variant: 'destructive' }); return; }
    setFotosSujo([...fotos, { k: crypto.randomUUID(), caption: '', external: true, url: u, provider: detectExternalProvider(u) }]);
    setLinkFoto('');
  };

  const voltar = () => {
    if (sujo && podeConteudo && !window.confirm('Há alterações não salvas. Sair mesmo assim?')) return;
    onVoltar(mudouRef.current);
  };

  // ======= Etapas =======
  const L = laudo;
  const ident = (
    <div className="grid gap-5">
      <Secao titulo="Cliente e técnico">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="ld-cnpj" rotulo="CNPJ / CPF">
            <CnpjInput id="ld-cnpj" disabled={!podeConteudo} value={L.companyDocument || ''} onChange={(e) => set({ companyDocument: e.target.value })}
              onEmpresa={(c) => set({ companyName: c.empresa, contato: c.telefone || L.contato })} />
          </Campo>
          <Campo id="ld-empresa" rotulo="Cliente / empresa">
            <Input id="ld-empresa" list="ld-empresas" value={L.companyName} onChange={(e) => set({ companyName: e.target.value })} placeholder="Nome do cliente" />
            <datalist id="ld-empresas">{empresas.map((e) => <option key={e} value={e} />)}</datalist>
          </Campo>
          <Campo id="ld-tecnico" rotulo="Técnico responsável">
            <Input id="ld-tecnico" value={L.technicianName} onChange={(e) => set({ technicianName: e.target.value })} />
          </Campo>
          {L.tipo === 'atendimento' && (
            <Campo id="ld-equip" rotulo="Equipamento" className="sm:col-span-2">
              <Input id="ld-equip" value={L.equipment} onChange={(e) => set({ equipment: e.target.value })} placeholder="Ex.: Notebook Dell Latitude 5420, SN 7XK2P" />
            </Campo>
          )}
        </div>
      </Secao>
      {L.tipo === 'equipamento' && (
        <>
          <Secao titulo="Equipamento">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Campo id="ld-pat" rotulo="Patrimônio / nº de série"><Input id="ld-pat" value={L.patrimonio} onChange={(e) => set({ patrimonio: e.target.value })} /></Campo>
              <Campo id="ld-marca" rotulo="Marca"><Input id="ld-marca" value={L.marca} onChange={(e) => set({ marca: e.target.value })} placeholder="Dell, Lenovo…" /></Campo>
              <Campo id="ld-modelo" rotulo="Modelo"><Input id="ld-modelo" value={L.modelo} onChange={(e) => set({ modelo: e.target.value })} /></Campo>
              <Campo rotulo="Tipo" className="sm:col-span-2 lg:col-span-3"><Opcoes rotulo="Tipo" valor={L.tipoEquip} opcoes={TIPOS_EQUIP} onChange={(v) => set({ tipoEquip: v })} /></Campo>
              <Campo id="ld-aquis" rotulo="Data de aquisição"><Input id="ld-aquis" type="date" value={L.dataAquisicao} onChange={(e) => set({ dataAquisicao: e.target.value })} /></Campo>
              <Campo rotulo="Em garantia" className="lg:col-span-2"><Opcoes rotulo="Em garantia" valor={L.garantia} opcoes={['Sim', 'Não', 'N/A']} onChange={(v) => set({ garantia: v })} /></Campo>
            </div>
          </Secao>
          <Secao titulo="Onde e com quem está">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="ld-setor" rotulo="Setor"><Input id="ld-setor" value={L.setor} onChange={(e) => set({ setor: e.target.value })} /></Campo>
              <Campo id="ld-unid" rotulo="Unidade"><Input id="ld-unid" value={L.unidade} onChange={(e) => set({ unidade: e.target.value })} /></Campo>
              <Campo id="ld-usu" rotulo="Usuário"><Input id="ld-usu" value={L.usuario} onChange={(e) => set({ usuario: e.target.value })} /></Campo>
              <Campo id="ld-cont" rotulo="Contato"><Input id="ld-cont" value={L.contato} onChange={(e) => set({ contato: e.target.value })} placeholder="Telefone ou e-mail" /></Campo>
            </div>
          </Secao>
          <Secao titulo="Finalidade de uso" sub="Marque todas que se aplicam.">
            <div className="flex flex-wrap gap-2">
              {FINALIDADES.map((f) => {
                const on = L.finalidades.includes(f);
                return (
                  <button key={f} type="button" aria-pressed={on} onClick={() => set({ finalidades: on ? L.finalidades.filter((x) => x !== f) : [...L.finalidades, f] })}
                    className={cn('rounded-full border px-3.5 py-1.5 text-sm font-semibold', on ? 'border-primary bg-primary/15 text-foreground' : 'border-border text-muted-foreground hover:text-foreground')}>
                    {f}
                  </button>
                );
              })}
              {L.finalidades.filter((f) => !FINALIDADES.includes(f)).map((f) => (
                <button key={f} type="button" aria-pressed onClick={() => set({ finalidades: L.finalidades.filter((x) => x !== f) })} className="rounded-full border border-primary bg-primary/15 px-3.5 py-1.5 text-sm font-semibold text-foreground">{f}</button>
              ))}
            </div>
            <Input className="mt-3" aria-label="Outra finalidade" value={L.finalidadeOutro} onChange={(e) => set({ finalidadeOutro: e.target.value })} placeholder="Outra finalidade (opcional)" />
          </Secao>
        </>
      )}
    </div>
  );

  const triagemAtend = (
    <Secao titulo="Triagem" sub="Como o equipamento chegou.">
      <div className="grid gap-5">
        <Campo rotulo="Estado geral"><Opcoes rotulo="Estado geral" valor={L.estadoAtend} opcoes={ESTADOS_ATEND} onChange={(v) => set({ estadoAtend: v })} cores={COR_SITUACAO} /></Campo>
        <Campo rotulo="Lacre de garantia"><Opcoes rotulo="Lacre de garantia" valor={L.lacre} opcoes={LACRE_OPCOES} onChange={(v) => set({ lacre: v })} cores={COR_SITUACAO} /></Campo>
        <Campo id="ld-acess" rotulo="Acessórios recebidos"><Input id="ld-acess" value={L.acessorios} onChange={(e) => set({ acessorios: e.target.value })} placeholder="Fonte, cabo, mouse…" /></Campo>
      </div>
    </Secao>
  );

  const diagAtend = (
    <Secao titulo="Diagnóstico">
      <div className="grid gap-4">
        <Campo id="ld-testes" rotulo="Testes realizados"><Textarea id="ld-testes" rows={4} value={L.testes} onChange={(e) => set({ testes: e.target.value })} /></Campo>
        <Campo id="ld-causa" rotulo="Causa raiz"><Textarea id="ld-causa" rows={3} value={L.causaRaiz} onChange={(e) => set({ causaRaiz: e.target.value })} /></Campo>
        <Campo id="ld-pecas" rotulo="Peças substituídas ou necessárias"><Textarea id="ld-pecas" rows={2} value={L.pecas} onChange={(e) => set({ pecas: e.target.value })} /></Campo>
      </div>
    </Secao>
  );

  const hwsw = (
    <div className="grid gap-5">
      <Secao titulo="Hardware" sub="Deixe em branco o que não foi avaliado.">
        <div className="divide-y divide-border">
          {L.hardware.map((h, i) => (
            <div key={h.componente + i} className="grid gap-2 py-3 lg:grid-cols-[180px_1fr_auto] lg:items-center">
              <p className="text-sm font-semibold text-foreground">{h.componente}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input aria-label={`${h.componente}: descrição`} value={h.descricao} placeholder="Descrição (modelo, capacidade…)" onChange={(e) => set({ hardware: L.hardware.map((x, j) => (j === i ? { ...x, descricao: e.target.value } : x)) })} />
                <Input aria-label={`${h.componente}: observação`} value={h.obs} placeholder="Observação" onChange={(e) => set({ hardware: L.hardware.map((x, j) => (j === i ? { ...x, obs: e.target.value } : x)) })} />
              </div>
              <Opcoes rotulo={`${h.componente}: situação`} valor={h.situacao} opcoes={['Bom', 'Regular', 'Ruim']} cores={COR_SITUACAO} onChange={(v) => set({ hardware: L.hardware.map((x, j) => (j === i ? { ...x, situacao: v as any } : x)) })} />
            </div>
          ))}
        </div>
      </Secao>
      <Secao titulo="Software">
        <div className="divide-y divide-border">
          {SOFTWARE_LINHAS.map((r) => {
            const v = L.software[r.key];
            const mudar = (p: Partial<typeof v>) => set({ software: { ...L.software, [r.key]: { ...v, ...p } } });
            return (
              <div key={r.key} className="grid gap-2 py-3 lg:grid-cols-[180px_1fr_auto] lg:items-center">
                <p className="text-sm font-semibold text-foreground">{r.label}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input aria-label={`${r.label}: descrição`} value={v.descricao} placeholder="Descrição / versão" onChange={(e) => mudar({ descricao: e.target.value })} />
                  <Input aria-label={`${r.label}: observação`} value={v.obs} placeholder="Observação" onChange={(e) => mudar({ obs: e.target.value })} />
                </div>
                <Opcoes rotulo={`${r.label}: situação`} valor={v.situacao} opcoes={r.opts} cores={COR_SITUACAO} onChange={(x) => mudar({ situacao: x })} />
              </div>
            );
          })}
        </div>
      </Secao>
    </div>
  );

  const estadoProb = (
    <div className="grid gap-5">
      <Secao titulo="Estado geral">
        <div className="grid gap-4 sm:grid-cols-2">
          {ESTADO_LINHAS.map((e) => (
            <Campo key={e.key} rotulo={e.label}>
              <Opcoes rotulo={e.label} valor={L.estado[e.key]} opcoes={e.opts} cores={COR_SITUACAO} onChange={(v) => set({ estado: { ...L.estado, [e.key]: v } })} />
            </Campo>
          ))}
        </div>
      </Secao>
      <Secao titulo="Problemas encontrados" acao={
        <button type="button" onClick={() => set({ problemas: [...L.problemas, problemaVazio()] })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t hover:underline"><Plus className="h-4 w-4" /> Adicionar problema</button>
      }>
        <div className="grid gap-3">
          {L.problemas.map((p, i) => {
            const mudar = (x: Partial<typeof p>) => set({ problemas: L.problemas.map((q, j) => (j === i ? { ...q, ...x } : q)) });
            return (
              <div key={i} className="rounded-xl border border-border bg-background/40 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">Problema {i + 1}</span>
                  {L.problemas.length > 1 && <button type="button" onClick={() => set({ problemas: L.problemas.filter((_, j) => j !== i) })} className="text-xs font-semibold text-muted-foreground hover:text-red-400" aria-label={`Remover problema ${i + 1}`}><Trash2 className="inline h-3.5 w-3.5" /> Remover</button>}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input aria-label={`Problema ${i + 1}: área`} value={p.area} placeholder="Área (ex.: desempenho, rede)" onChange={(e) => mudar({ area: e.target.value })} />
                  <Opcoes rotulo={`Problema ${i + 1}: criticidade`} valor={p.criticidade} opcoes={CRITICIDADES} cores={COR_SITUACAO} onChange={(v) => mudar({ criticidade: v })} />
                  <Textarea aria-label={`Problema ${i + 1}: descrição`} rows={2} value={p.descricao} placeholder="Descrição" onChange={(e) => mudar({ descricao: e.target.value })} />
                  <Textarea aria-label={`Problema ${i + 1}: ação recomendada`} rows={2} value={p.acao} placeholder="Ação recomendada" onChange={(e) => mudar({ acao: e.target.value })} />
                </div>
              </div>
            );
          })}
        </div>
      </Secao>
    </div>
  );

  const parecer = (
    <div className="grid gap-5">
      <Secao titulo="Parecer conclusivo">
        <Opcoes rotulo="Parecer" valor={L.parecer} opcoes={PARECERES.map((p) => ({ v: p.v, l: p.l }))} cores={COR_SITUACAO} onChange={(v) => set({ parecer: v })} />
        <Campo id="ld-parecer-txt" rotulo="Justificativa" className="mt-4"><Textarea id="ld-parecer-txt" rows={4} value={L.parecerTexto} onChange={(e) => set({ parecerTexto: e.target.value })} /></Campo>
      </Secao>
      <Secao titulo="Recomendações" acao={
        <button type="button" onClick={() => set({ recomendacoes: [...L.recomendacoes, recVazia()] })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t hover:underline"><Plus className="h-4 w-4" /> Adicionar</button>
      }>
        <div className="grid gap-3">
          {L.recomendacoes.map((r, i) => {
            const mudar = (x: Partial<typeof r>) => set({ recomendacoes: L.recomendacoes.map((q, j) => (j === i ? { ...q, ...x } : q)) });
            return (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_180px_140px_auto]">
                <Input aria-label={`Recomendação ${i + 1}`} value={r.texto} placeholder="Recomendação" onChange={(e) => mudar({ texto: e.target.value })} />
                <Input aria-label={`Recomendação ${i + 1}: responsável`} value={r.responsavel} placeholder="Responsável" onChange={(e) => mudar({ responsavel: e.target.value })} />
                <Input aria-label={`Recomendação ${i + 1}: prazo`} value={r.prazo} placeholder="Prazo" onChange={(e) => mudar({ prazo: e.target.value })} />
                <button type="button" onClick={() => set({ recomendacoes: L.recomendacoes.length > 1 ? L.recomendacoes.filter((_, j) => j !== i) : [recVazia()] })} className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground hover:text-red-400" aria-label={`Remover recomendação ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            );
          })}
        </div>
      </Secao>
      <Secao titulo="Observações finais"><Textarea aria-label="Observações finais" rows={3} value={L.observacoesFinais} onChange={(e) => set({ observacoesFinais: e.target.value })} /></Secao>
    </div>
  );

  const evidencias = (
    <Secao titulo="Evidências" sub="Fotos de até 5 MB, ou links do OneDrive / Google Drive.">
      <div className="mb-4 flex flex-wrap gap-2">
        <input ref={inputFotos} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addFotos(e.target.files)} aria-label="Escolher fotos" />
        <button type="button" onClick={() => inputFotos.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60"><Camera className="h-4 w-4" /> Adicionar fotos</button>
        <div className="flex min-w-[260px] flex-1 gap-2">
          <Input value={linkFoto} onChange={(e) => setLinkFoto(e.target.value)} placeholder="https:// link da foto" aria-label="Link da foto" />
          <button type="button" onClick={addLink} disabled={!linkFoto.trim()} className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 text-sm font-semibold text-foreground disabled:opacity-50"><Link2 className="h-4 w-4" /> Adicionar</button>
        </div>
      </div>
      {carregandoFotos ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Carregando fotos…</p>
      ) : !fotos.length ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Nenhuma evidência ainda.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {fotos.map((f, i) => (
            <figure key={f.k} className="overflow-hidden rounded-xl border border-border bg-background/40">
              <div className="relative grid aspect-[4/3] place-items-center bg-background/60">
                {f.dataUrl ? <img src={f.dataUrl} alt={f.caption || `Foto ${i + 1}`} className="h-full w-full object-contain" />
                  : f.external ? <a href={f.url} target="_blank" rel="noreferrer" className="px-4 text-center text-sm text-d7-sky underline">{f.provider}: abrir link</a>
                  : <span className="px-4 text-center text-xs text-amber-300">Não consegui baixar esta foto agora. Ela continua guardada no laudo.</span>}
                <button type="button" onClick={() => setFotosSujo(fotos.filter((x) => x.k !== f.k))} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white hover:bg-red-600" aria-label={`Remover foto ${i + 1}`}><X className="h-4 w-4" /></button>
              </div>
              <Input className="rounded-none border-0 border-t border-border" aria-label={`Legenda da foto ${i + 1}`} value={f.caption} placeholder="Legenda" onChange={(e) => setFotosSujo(fotos.map((x) => (x.k === f.k ? { ...x, caption: e.target.value } : x)))} />
            </figure>
          ))}
        </div>
      )}
    </Secao>
  );

  const assinaturas = (
    <div className="grid gap-5">
      {L.tipo === 'atendimento' && (
        <fieldset disabled={!podeConteudo} className="contents">
          <Secao titulo="Conclusão">
            <Campo rotulo="Status final"><Opcoes rotulo="Status final" valor={L.statusFinal} opcoes={STATUS_ATEND} cores={COR_SITUACAO} onChange={(v) => set({ statusFinal: v })} /></Campo>
            <Campo id="ld-rec" rotulo="Recomendações" className="mt-4"><Textarea id="ld-rec" rows={3} value={L.recomendacoesTexto} onChange={(e) => set({ recomendacoesTexto: e.target.value })} /></Campo>
          </Secao>
        </fieldset>
      )}
      <Secao titulo="Assinaturas" sub="Assine aqui na tela ou mande um link para o cliente assinar pelo celular.">
        <fieldset disabled={!podeAssinar} className="grid gap-4 lg:grid-cols-3">
          <div>
            <SignaturePad label="Técnico responsável" value={L.assinaturaTecnico} onChange={(v) => set({ assinaturaTecnico: v })} readOnly={!podeAssinar} />
          </div>
          {(L.tipo === 'equipamento' || L.assinaturaGestor) && (
            <div className="grid gap-2">
              <SignaturePad label="Gestor / supervisor" value={L.assinaturaGestor} onChange={(v) => set({ assinaturaGestor: v })} readOnly={!podeAssinar} />
              <Input aria-label="Nome do gestor" value={L.gestorNome} placeholder="Nome do gestor" onChange={(e) => set({ gestorNome: e.target.value })} />
              <Input aria-label="Cargo do gestor" value={L.gestorCargo} placeholder="Cargo" onChange={(e) => set({ gestorCargo: e.target.value })} />
            </div>
          )}
          <div className="grid gap-2">
            <SignaturePad label={L.tipo === 'equipamento' ? 'Usuário do equipamento' : 'Cliente'} value={L.assinaturaUsuario} onChange={(v) => set({ assinaturaUsuario: v })} readOnly={!podeAssinar} />
            <Input aria-label="Nome de quem assina" value={L.usuarioNome} placeholder="Nome" onChange={(e) => set({ usuarioNome: e.target.value })} />
            {L.tipo === 'equipamento' && <Input aria-label="Matrícula" value={L.usuarioMatricula} placeholder="Matrícula (opcional)" onChange={(e) => set({ usuarioMatricula: e.target.value })} />}
          </div>
        </fieldset>
      </Secao>
      <Secao titulo="Assinatura por link" sub="O cliente abre no celular, assina e a assinatura entra no laudo sozinha.">
        {linha ? <SignatureLinksManager reportId={linha.id} /> : <p className="text-sm text-muted-foreground">Salve o rascunho uma vez para gerar links de assinatura.</p>}
      </Secao>
      <Secao titulo={emitido ? 'Laudo emitido' : 'Antes de emitir'}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {pend.map((p) => (
            <li key={p.label}>
              <button type="button" onClick={() => setPasso(p.passo)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-background/60">
                {p.ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> : <Circle className={cn('h-4 w-4 shrink-0', p.obrigatoria ? 'text-d7-orange' : 'text-muted-foreground')} />}
                <span className={cn(p.ok ? 'text-foreground' : 'text-muted-foreground')}>{p.label}</span>
                {!p.ok && p.obrigatoria && <span className="ml-auto text-[11px] font-bold uppercase text-d7-orange">obrigatório</span>}
              </button>
            </li>
          ))}
        </ul>
        {emitido ? (
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-100">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            Emitido em {new Date(linha!.generated_at).toLocaleString('pt-BR')}. O código de validação e o QR não mudam mais, mesmo com novas assinaturas ou revisões.
          </p>
        ) : (
          <button type="button" onClick={() => setConfirmarEmissao(true)} disabled={!podeEmitir(L, fotos.length) || !!salvando || !podeConteudo}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-d7-orange-d disabled:opacity-50 sm:w-auto">
            {salvando === 'emitir' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} Emitir laudo
          </button>
        )}
        {!emitido && obrigatoriasFaltando.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Falta: {obrigatoriasFaltando.map((p) => p.label.toLowerCase()).join(', ')}.</p>}
      </Secao>
    </div>
  );

  const conteudo = L.tipo === 'atendimento'
    ? [ident, triagemAtend, diagAtend, evidencias, assinaturas][passo - 1]
    : [ident, hwsw, estadoProb, parecer, evidencias, assinaturas][passo - 1];
  const ultimo = passo === passos.length;
  const res = resultado(L.tipo, L.tipo === 'equipamento' ? L.parecer : L.statusFinal);

  return (
    <div className="space-y-5">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={voltar} className="grid h-10 w-10 place-items-center rounded-lg border border-input text-muted-foreground hover:text-foreground" aria-label="Voltar para a lista"><ArrowLeft className="h-4 w-4" /></button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-d7-orange">{L.tipo === 'equipamento' ? 'Laudo de equipamento' : 'Laudo de atendimento'}</p>
            <h2 className="flex flex-wrap items-center gap-2 text-xl font-extrabold text-foreground">
              {linha?.report_number || 'Novo laudo'}
              <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', emitido ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300')}>{emitido ? 'Emitido' : 'Rascunho'}</span>
              {emitido && versao > 1 && <span className="rounded-full bg-background/60 px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">v{versao}</span>}
              {res.label !== '—' && <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-bold', COR_SITUACAO[L.tipo === 'equipamento' ? L.parecer : L.statusFinal])}>{res.label}</span>}
            </h2>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {salvando === 'auto' ? 'Salvando…' : sujo ? 'Alterações não salvas' : autoSalvo ? `Salvo automaticamente às ${autoSalvo.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}
          </span>
          <button type="button" onClick={() => abrirPrevia()} disabled={gerandoPdf} className="inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60 disabled:opacity-60">
            {gerandoPdf ? <Loader2 className="h-4 w-4 animate-spin" /> : emitido ? <FileDown className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {emitido ? 'PDF' : 'Prévia do PDF'}
          </button>
          {(podeConteudo || podeAssinar) && (
            <button type="button" onClick={() => salvar('rascunho')} disabled={!!salvando || carregandoFotos || (!sujo && !!linha)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d disabled:opacity-50">
              {salvando === 'rascunho' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {emitido ? 'Salvar' : 'Salvar rascunho'}
            </button>
          )}
        </div>
      </div>

      {emitido && !podeConteudo && (
        <p className="flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-d7-orange" />
          Laudo emitido: o conteúdo fica travado. {podeAssinar ? 'Você ainda pode colher assinaturas e gerar links.' : 'Você pode ver e baixar o PDF.'} Para editar, peça a um admin a permissão "editar laudos".
        </p>
      )}
      {emitido && podeConteudo && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Laudo já emitido. Se você mudar o conteúdo, a alteração fica registrada como revisão no PDF. O QR e o código de validação continuam os mesmos.
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        {/* Etapas */}
        <nav aria-label="Etapas do laudo" className="lg:sticky lg:top-24 lg:self-start">
          <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {passos.map((p, i) => {
              const n = i + 1;
              const falta = pend.some((x) => x.passo === n && x.obrigatoria && !x.ok);
              return (
                <li key={p.t} className="shrink-0">
                  <button type="button" onClick={() => setPasso(n)} aria-current={passo === n ? 'step' : undefined}
                    className={cn('flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors', passo === n ? 'border-primary bg-primary/10' : 'border-transparent hover:bg-card')}>
                    <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold', passo === n ? 'bg-primary text-white' : falta ? 'border border-d7-orange/60 text-d7-orange' : 'bg-card text-muted-foreground')}>{n}</span>
                    <span>
                      <span className="block whitespace-nowrap text-sm font-semibold text-foreground">{p.t}</span>
                      <span className="hidden text-xs text-muted-foreground lg:block">{p.d}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="min-w-0 space-y-5">
          {ultimo ? conteudo : <fieldset disabled={!podeConteudo} className="min-w-0">{conteudo}</fieldset>}
          <div className="flex justify-between gap-2">
            <button type="button" onClick={() => setPasso(passo - 1)} disabled={passo === 1} className="inline-flex items-center gap-1.5 rounded-lg border border-input px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Anterior</button>
            {!ultimo && <button type="button" onClick={() => setPasso(passo + 1)} className="inline-flex items-center gap-1.5 rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60">Próximo <ChevronRight className="h-4 w-4" /></button>}
          </div>
        </div>
      </div>

      <Dialog open={confirmarEmissao} onOpenChange={setConfirmarEmissao}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Emitir o laudo?</DialogTitle>
            <DialogDescription>
              O laudo ganha código de validação e QR. Depois disso, só quem tem permissão de editar laudos pode mudar o conteúdo, e cada mudança fica registrada como revisão.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmarEmissao(false)} className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">Cancelar</button>
            <button type="button" onClick={emitir} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d"><ShieldCheck className="h-4 w-4" /> Emitir</button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!previa} onOpenChange={(v) => { if (!v && previa) { URL.revokeObjectURL(previa.url); setPrevia(null); } }}>
        <DialogContent className="flex h-[92vh] max-w-5xl flex-col">
          <DialogHeader>
            <DialogTitle>{emitido ? 'PDF do laudo' : 'Prévia do PDF'}</DialogTitle>
            <DialogDescription>{emitido ? 'Versão atual do documento, com o QR de validação.' : 'Rascunho. O QR aparece depois da emissão.'}</DialogDescription>
          </DialogHeader>
          {previa && <iframe title="PDF do laudo" src={previa.url} className="min-h-0 flex-1 rounded-lg border border-border bg-white" />}
          {previa && (
            <a href={previa.url} download={previa.nome} className="inline-flex items-center justify-center gap-2 self-end rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d">
              <FileDown className="h-4 w-4" /> Baixar PDF
            </a>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
