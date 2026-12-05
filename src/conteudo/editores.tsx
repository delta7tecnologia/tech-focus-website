// Campos do editor "Conteúdo do site" (painel).
import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Copy, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Campo, SubCampo } from './tipos';
import { OPCOES_ICONE, iconeDe } from './icones';
import { imagemSegura } from './Rico';

// ---------------------------------------------------------------------
// Envio de imagens: reduz para no máximo 1600 px e converte para WebP.
// ---------------------------------------------------------------------
const BUCKET = 'site-midia';
const MAX_LADO = 1600;

async function paraWebp(arquivo: File): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * escala);
  const h = Math.round(bmp.height * escala);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/webp', 0.82));
  if (blob && blob.type === 'image/webp') return blob;
  // Navegador sem WebP: JPEG
  const jpg = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85));
  if (!jpg) throw new Error('Não foi possível processar a imagem.');
  return jpg;
}

export async function enviarImagem(arquivo: File, manterPng = false): Promise<string> {
  if (!/^image\/(png|jpe?g|webp|gif)$/i.test(arquivo.type)) throw new Error('Envie uma imagem JPG, PNG ou WebP.');
  if (arquivo.size > 25 * 1024 * 1024) throw new Error('Imagem muito grande (máximo 25 MB).');
  // Logos em PNG mantêm a transparência se forem pequenos.
  const blob = manterPng && arquivo.type === 'image/png' && arquivo.size < 1.5 * 1024 * 1024 ? arquivo : await paraWebp(arquivo);
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  const caminho = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await (supabase as any).storage.from(BUCKET).upload(caminho, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(error.message || 'Falha ao enviar a imagem.');
  return (supabase as any).storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl as string;
}

// ---------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------
const mover = <T,>(arr: T[], i: number, d: -1 | 1) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const n = [...arr];
  [n[i], n[j]] = [n[j], n[i]];
  return n;
};

const BotoesOrdem = ({ i, total, onMover, onRemover, onDuplicar }: {
  i: number; total: number; onMover: (d: -1 | 1) => void; onRemover: () => void; onDuplicar?: () => void;
}) => (
  <div className="flex shrink-0 items-center gap-0.5">
    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={i === 0} onClick={() => onMover(-1)} aria-label="Subir"><ArrowUp className="h-4 w-4" /></Button>
    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={i === total - 1} onClick={() => onMover(1)} aria-label="Descer"><ArrowDown className="h-4 w-4" /></Button>
    {onDuplicar && <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={onDuplicar} aria-label="Duplicar"><Copy className="h-4 w-4" /></Button>}
    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={onRemover} aria-label="Remover"><Trash2 className="h-4 w-4" /></Button>
  </div>
);

export function ListaEditor({ valor, onChange }: { valor: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {valor.map((t, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <Input value={t} onChange={(e) => onChange(valor.map((x, j) => (j === i ? e.target.value : x)))} />
          <BotoesOrdem i={i} total={valor.length} onMover={(d) => onChange(mover(valor, i, d))} onRemover={() => onChange(valor.filter((_, j) => j !== i))} />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...valor, ''])}><Plus className="mr-1 h-4 w-4" /> Adicionar item</Button>
    </div>
  );
}

export function ImagemEditor({ valor, onChange, png }: { valor: string; onChange: (v: string) => void; png?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const { toast } = useToast();
  const url = imagemSegura(valor);
  const escolher = async (f?: File) => {
    if (!f) return;
    setEnviando(true);
    try {
      onChange(await enviarImagem(f, png));
    } catch (e: any) {
      toast({ title: 'Não foi possível enviar', description: e.message, variant: 'destructive' });
    } finally {
      setEnviando(false);
      if (ref.current) ref.current.value = '';
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="grid h-24 w-36 place-items-center overflow-hidden rounded-lg border bg-muted/40">
        {url ? <img src={url} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-muted-foreground">Sem imagem</span>}
      </div>
      <div className="flex flex-col gap-2">
        <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => escolher(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" disabled={enviando} onClick={() => ref.current?.click()}>
          {enviando ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <ImagePlus className="mr-1 h-4 w-4" />} {url ? 'Trocar imagem' : 'Enviar imagem'}
        </Button>
        {url && <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}><X className="mr-1 h-4 w-4" /> Remover</Button>}
      </div>
    </div>
  );
}

export function FotosEditor({ valor, onChange }: { valor: { url: string; alt: string }[]; onChange: (v: { url: string; alt: string }[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(0);
  const { toast } = useToast();
  const adicionar = async (lista: FileList | null) => {
    const arquivos = Array.from(lista ?? []);
    if (!arquivos.length) return;
    setEnviando(arquivos.length);
    const novas: { url: string; alt: string }[] = [];
    for (const f of arquivos) {
      try {
        novas.push({ url: await enviarImagem(f), alt: '' });
      } catch (e: any) {
        toast({ title: `Não foi possível enviar ${f.name}`, description: e.message, variant: 'destructive' });
      }
      setEnviando((n) => n - 1);
    }
    if (novas.length) onChange([...valor, ...novas]);
    if (ref.current) ref.current.value = '';
  };
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {valor.map((f, i) => (
          <div key={f.url + i} className="overflow-hidden rounded-lg border bg-card">
            <div className="aspect-[4/3] bg-muted/40">
              {imagemSegura(f.url) && <img src={imagemSegura(f.url)!} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="space-y-2 p-2">
              <Input placeholder="Descrição da foto (para quem não enxerga)" value={f.alt} onChange={(e) => onChange(valor.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Foto {i + 1}</span>
                <BotoesOrdem i={i} total={valor.length} onMover={(d) => onChange(mover(valor, i, d))} onRemover={() => onChange(valor.filter((_, j) => j !== i))} />
              </div>
            </div>
          </div>
        ))}
        {enviando > 0 && (
          <div className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Enviando {enviando}...</span>
          </div>
        )}
      </div>
      <input ref={ref} type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => adicionar(e.target.files)} />
      <Button type="button" variant="outline" disabled={enviando > 0} onClick={() => ref.current?.click()}>
        <ImagePlus className="mr-1 h-4 w-4" /> Adicionar fotos
      </Button>
      <p className="text-xs text-muted-foreground">As fotos são reduzidas e otimizadas automaticamente. Pode enviar direto do celular.</p>
    </div>
  );
}

const IconeSelect = ({ valor, onChange }: { valor: string; onChange: (v: string) => void }) => {
  return (
    <Select value={valor || undefined} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Escolha um ícone" />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {OPCOES_ICONE.map((o) => {
          const I = iconeDe(o.v);
          return (
            <SelectItem key={o.v} value={o.v}>
              <span className="flex items-center gap-2"><I className="h-4 w-4" /> {o.l}</span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};

function SubEditor({ sub, valor, onChange }: { sub: SubCampo; valor: any; onChange: (v: any) => void }) {
  switch (sub.tipo) {
    case 'texto': case 'link':
      return <Input value={valor ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'paragrafo':
      return <Textarea rows={3} value={valor ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'lista':
      return <ListaEditor valor={Array.isArray(valor) ? valor : []} onChange={onChange} />;
    case 'icone':
      return <IconeSelect valor={valor ?? ''} onChange={onChange} />;
    case 'imagem':
      return <ImagemEditor valor={valor ?? ''} onChange={onChange} />;
    case 'sim':
      return <Switch checked={!!valor} onCheckedChange={onChange} />;
    case 'opcao':
      return (
        <Select value={valor === '' || valor == null ? '__nenhum' : String(valor)} onValueChange={(v) => onChange(v === '__nenhum' ? '' : v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {sub.opcoes!.map((o) => <SelectItem key={o.v || '__nenhum'} value={o.v || '__nenhum'}>{o.l}</SelectItem>)}
          </SelectContent>
        </Select>
      );
  }
}

export function ItensEditor({ campo, valor, onChange }: { campo: Extract<Campo, { tipo: 'itens' }>; valor: Record<string, any>[]; onChange: (v: Record<string, any>[]) => void }) {
  const [aberto, setAberto] = useState<number | null>(null);
  const titulo = (it: Record<string, any>, i: number) => String(it[campo.resumo ?? ''] || it.t || it.nome || it.titulo || `Item ${i + 1}`);
  const fixos = campo.sub.length === 1 && campo.padrao.every((x) => x.id); // ex.: nomes de categorias
  const novo = () => {
    const base = campo.novo ?? Object.fromEntries(campo.sub.map((s) => [s.k, s.tipo === 'lista' ? [] : s.tipo === 'sim' ? false : '']));
    onChange([...valor, { ...base, id: crypto.randomUUID().slice(0, 8) }]);
    setAberto(valor.length);
  };
  return (
    <div className="space-y-2">
      {valor.map((it, i) => {
        const open = aberto === i;
        const inativo = it.ativo === false;
        return (
          <div key={i} className={cn('rounded-lg border bg-card', inativo && 'opacity-60')}>
            <div className="flex items-center gap-2 px-2 py-1.5">
              <button type="button" className="flex min-w-0 flex-1 items-center gap-2 px-1 py-1 text-left" onClick={() => setAberto(open ? null : i)} aria-expanded={open}>
                <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform', open && 'rotate-180')} />
                {'icone' in it && React.createElement(iconeDe(it.icone), { className: 'h-4 w-4 shrink-0 text-primary' })}
                <span className="truncate font-medium">{titulo(it, i)}</span>
                {inativo && <span className="shrink-0 rounded bg-muted px-1.5 text-xs">oculto</span>}
                {it.inicio === true && <span className="shrink-0 rounded bg-primary/15 px-1.5 text-xs text-primary">início</span>}
              </button>
              {!fixos && (
                <BotoesOrdem
                  i={i}
                  total={valor.length}
                  onMover={(d) => { onChange(mover(valor, i, d)); setAberto(null); }}
                  onDuplicar={() => onChange([...valor.slice(0, i + 1), { ...it, id: crypto.randomUUID().slice(0, 8) }, ...valor.slice(i + 1)])}
                  onRemover={() => { if (window.confirm(`Remover "${titulo(it, i)}"?`)) { onChange(valor.filter((_, j) => j !== i)); setAberto(null); } }}
                />
              )}
            </div>
            {open && (
              <div className="grid gap-4 border-t p-4 md:grid-cols-2">
                {campo.sub.map((s) => (
                  <div key={s.k} className={cn('space-y-1.5', (s.tipo === 'paragrafo' || s.tipo === 'lista' || s.tipo === 'imagem') && 'md:col-span-2')}>
                    <label className="text-sm font-medium">{s.rotulo}</label>
                    <SubEditor sub={s} valor={it[s.k]} onChange={(v) => onChange(valor.map((x, j) => (j === i ? { ...x, [s.k]: v } : x)))} />
                    {s.dica && <p className="text-xs text-muted-foreground">{s.dica}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {!fixos && <Button type="button" variant="outline" size="sm" onClick={novo}><Plus className="mr-1 h-4 w-4" /> Adicionar</Button>}
    </div>
  );
}

/** Editor do campo conforme o tipo. */
export function CampoEditor({ campo, valor, onChange }: { campo: Campo; valor: any; onChange: (v: any) => void }) {
  switch (campo.tipo) {
    case 'texto': case 'link':
      return <Input value={valor} onChange={(e) => onChange(e.target.value)} />;
    case 'paragrafo':
      return <Textarea rows={3} value={valor} onChange={(e) => onChange(e.target.value)} />;
    case 'sim':
      return <div><Switch checked={!!valor} onCheckedChange={onChange} /></div>;
    case 'documento':
      return <Textarea rows={22} className="font-mono text-sm" value={valor} onChange={(e) => onChange(e.target.value)} />;
    case 'lista':
      return <ListaEditor valor={valor} onChange={onChange} />;
    case 'imagem':
      return <ImagemEditor valor={valor} onChange={onChange} png />;
    case 'fotos':
      return <FotosEditor valor={valor} onChange={onChange} />;
    case 'itens':
      return <ItensEditor campo={campo} valor={valor} onChange={onChange} />;
  }
}
