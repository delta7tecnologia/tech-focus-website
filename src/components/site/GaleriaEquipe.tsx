import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Eyebrow, Reveal } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura } from '@/conteudo/Rico';
import { cn } from '@/lib/utils';

type Foto = { url: string; alt: string };

/** No computador: a primeira foto em destaque e as demais em grade. No celular: carrossel que se arrasta. */
const posicoesGrade = [
  'lg:col-span-2 lg:row-span-2',
  '', '', '', '',
  '', '',
  'lg:col-span-2',
];

const GaleriaEquipe = () => {
  const c = useBloco('inicio.equipe');
  const fotos = ((c.fotos as Foto[]) || []).map((f) => ({ ...f, src: imagemSegura(f.url) })).filter((f): f is Foto & { src: string } => !!f.src);
  const [aberta, setAberta] = useState<number | null>(null);
  if (fotos.length === 0) return null;

  const ir = (d: number) => setAberta((i) => (i === null ? i : (i + d + fotos.length) % fotos.length));
  // Com 8 fotos usa o desenho completo; com outra quantidade, grade simples.
  const completa = fotos.length === posicoesGrade.length;

  return (
    <div className="mt-14">
      <Reveal>
        <div className="mb-[18px]">
          <Eyebrow className="mb-1">{c.eyebrow}</Eyebrow>
          <h3 className="text-[22px] font-bold">{c.titulo}</h3>
          {c.sub && <p className="mt-1.5 max-w-[680px] text-d7-soft">{c.sub}</p>}
        </div>
      </Reveal>

      <div
        className={cn(
          '-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-0 sm:px-0',
          'lg:mx-0 lg:grid lg:auto-rows-[190px] lg:grid-cols-4 lg:gap-3.5 lg:overflow-visible lg:px-0 lg:pb-0 xl:auto-rows-[210px]',
        )}
      >
        {fotos.map((f, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setAberta(i)}
            aria-label={`Ampliar foto: ${f.alt || `foto ${i + 1}`}`}
            className={cn(
              'group relative aspect-[3/2] w-[78%] shrink-0 snap-center overflow-hidden rounded-[14px] border border-d7-line bg-d7-card sm:w-[46%] lg:aspect-auto lg:w-auto lg:shrink',
              completa ? posicoesGrade[i] : '',
            )}
          >
            <img
              src={f.src}
              alt={f.alt || ''}
              loading="lazy"
              decoding="async"
              width={1400}
              height={933}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      <DialogPrimitive.Root open={aberta !== null} onOpenChange={(o) => !o && setAberta(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/85 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            className="fixed inset-0 z-[101] flex items-center justify-center p-3 outline-none sm:p-8"
            onClick={(e) => { if (e.target === e.currentTarget) setAberta(null); }}
            aria-describedby={undefined}
          >
            <DialogPrimitive.Title className="sr-only">Foto da equipe Delta7</DialogPrimitive.Title>
            {aberta !== null && (
              <figure className="relative max-h-full max-w-[1200px]">
                <img src={fotos[aberta].src} alt={fotos[aberta].alt || ''} className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain" />
                {fotos[aberta].alt && <figcaption className="mt-2 text-center text-sm text-white/80">{fotos[aberta].alt}</figcaption>}
              </figure>
            )}
            <DialogPrimitive.Close className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:right-6 sm:top-6" aria-label="Fechar">
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
            {fotos.length > 1 && (
              <>
                <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:left-6">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" onClick={() => ir(1)} aria-label="Próxima foto" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:right-6">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
};

export default GaleriaEquipe;
