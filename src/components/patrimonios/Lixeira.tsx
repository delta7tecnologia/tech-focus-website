import React, { useState } from 'react';
import { KeyRound, Loader2, Monitor, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatLicenseTitle } from '@/lib/licenseCatalog';
import { restaurar, useLixeira, type ItemLixeira } from './api';

export default function Lixeira({ admin, onMudou }: { admin: boolean; onMudou: () => void }) {
  const { data = [], isLoading, error, refetch } = useLixeira(true);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [verRestaurados, setVerRestaurados] = useState(false);
  const { toast } = useToast();

  const itens = data.filter((i) => verRestaurados || !i.restaurado_em);

  const voltar = async (i: ItemLixeira) => {
    setOcupado(i.id);
    try {
      await restaurar(i, data);
      toast({ title: i.tipo === 'patrimonio' ? 'Máquina restaurada' : 'Licença restaurada' });
      await refetch();
      onMudou();
    } catch (e: any) {
      toast({ title: 'Não foi possível restaurar', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setOcupado(null);
    }
  };

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>;
  if (error) return <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">A lixeira ainda não está disponível. Ela passa a funcionar quando a atualização do banco for aplicada.</p>;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-foreground">Lixeira</h3>
          <p className="text-sm text-muted-foreground">Cópia de tudo que foi removido, por qualquer tela. {admin ? 'Restaure com um clique.' : 'Só um admin pode restaurar.'}</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={verRestaurados} onChange={(e) => setVerRestaurados(e.target.checked)} /> Mostrar já restaurados
        </label>
      </div>
      {!itens.length ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Nada na lixeira.</p>
      ) : (
        <ul className="divide-y divide-border">
          {itens.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-background/60">
                {i.tipo === 'patrimonio' ? <Monitor className="h-4 w-4 text-d7-sky" /> : <KeyRound className="h-4 w-4 text-d7-orange" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {i.tipo === 'patrimonio' ? `Máquina ${i.descricao || ''}` : `Licença ${i.descricao || formatLicenseTitle(i.dados)}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  Removida em {new Date(i.removido_em).toLocaleString('pt-BR')}
                  {i.tipo === 'licenca' && i.dados?.license_key ? ` · chave final ${String(i.dados.license_key).slice(-5)}` : ''}
                  {i.restaurado_em ? ` · restaurada em ${new Date(i.restaurado_em).toLocaleString('pt-BR')}` : ''}
                </p>
              </div>
              {admin && !i.restaurado_em && (
                <button type="button" onClick={() => voltar(i)} disabled={!!ocupado} className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-sm font-semibold text-foreground hover:border-primary/60 disabled:opacity-60">
                  {ocupado === i.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Restaurar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
