import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, TriangleAlert, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CARGOS, GRUPOS_PERMISSAO, usePermissoesDosCargos, type Cargo, type MapaPermissoes } from '@/lib/permissoes';

const AdminPermissoes = () => {
  const { data, isLoading, error } = usePermissoesDosCargos();
  const qc = useQueryClient();
  const { toast } = useToast();

  const salvar = useMutation({
    mutationFn: async ({ cargo, permissao, permitido }: { cargo: Cargo; permissao: string; permitido: boolean }) => {
      const { error } = await (supabase as any)
        .from('cargo_permissoes')
        .upsert({ cargo, permissao, permitido, updated_at: new Date().toISOString() }, { onConflict: 'cargo,permissao' });
      if (error) throw error;
    },
    onMutate: async ({ cargo, permissao, permitido }) => {
      await qc.cancelQueries({ queryKey: ['cargo-permissoes'] });
      const antes = qc.getQueryData<Record<Cargo, MapaPermissoes>>(['cargo-permissoes']);
      if (antes) qc.setQueryData(['cargo-permissoes'], { ...antes, [cargo]: { ...antes[cargo], [permissao]: permitido } });
      return { antes };
    },
    onError: (e: any, _v, ctx) => {
      if (ctx?.antes) qc.setQueryData(['cargo-permissoes'], ctx.antes);
      toast({ title: 'Não foi possível salvar', description: e?.message, variant: 'destructive' });
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['cargo-permissoes'] });
      qc.invalidateQueries({ queryKey: ['minhas-permissoes'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-d7-orange" />
        <p>
          Defina o que cada cargo pode fazer na Área Técnica. As mudanças valem na hora e também são bloqueadas no banco de dados.
          O administrador sempre pode tudo. Para mudar o cargo de uma pessoa, use a tela <b className="text-foreground">Técnicos</b>.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <p className="text-foreground">
            As permissões ainda não estão ativas no banco de dados. Aplique a migração <code>20261209190000_cargos_permissoes</code> no Supabase
            (no Lovable, ela é aplicada ao sincronizar). Enquanto isso, todos os técnicos aprovados continuam com acesso total.
          </p>
        </div>
      )}

      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Carregando...</p>
      ) : data ? (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-4 py-3 font-semibold text-foreground">Permissão</th>
                  {CARGOS.map((c) => (
                    <th key={c.id} className="w-[130px] px-3 py-3 text-center font-semibold text-foreground">{c.nome}</th>
                  ))}
                  <th className="w-[90px] px-3 py-3 text-center font-semibold text-muted-foreground">Admin</th>
                </tr>
              </thead>
              <tbody>
                {GRUPOS_PERMISSAO.map((g) => (
                  <GrupoLinhas key={g.titulo} grupo={g} dados={data} onToggle={(cargo, permissao, permitido) => salvar.mutate({ cargo, permissao, permitido })} />
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
};

const GrupoLinhas = ({
  grupo, dados, onToggle,
}: {
  grupo: (typeof GRUPOS_PERMISSAO)[number];
  dados: Record<Cargo, MapaPermissoes>;
  onToggle: (cargo: Cargo, permissao: string, permitido: boolean) => void;
}) => (
  <>
    <tr className="bg-muted/40">
      <td colSpan={CARGOS.length + 2} className="px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-d7-orange-t">{grupo.titulo}</td>
    </tr>
    {grupo.itens.map((i) => (
      <tr key={i.id} className="border-b border-border last:border-0">
        <td className="px-4 py-3">
          <p className="font-medium text-foreground">{i.nome}</p>
          <p className="text-xs text-muted-foreground">{i.ajuda}</p>
        </td>
        {CARGOS.map((c) => (
          <td key={c.id} className="px-3 py-3 text-center">
            <Switch
              aria-label={`${i.nome} para ${c.nome}`}
              checked={!!dados[c.id]?.[i.id]}
              onCheckedChange={(v) => onToggle(c.id, i.id, v)}
            />
          </td>
        ))}
        <td className="px-3 py-3 text-center text-muted-foreground"><Check className="mx-auto h-4 w-4" /></td>
      </tr>
    ))}
  </>
);

export default AdminPermissoes;
