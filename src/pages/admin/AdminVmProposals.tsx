import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FilePlus, Edit, Trash2, FileDown, Loader2, Lock, FileText } from 'lucide-react';
import VmProposalForm from '@/components/proposals/VmProposalForm';
import { downloadVmProposalPdf } from '@/utils/vmProposalPdf';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  rascunho: { label: 'Rascunho', color: 'bg-muted text-d7-soft' },
  enviada:  { label: 'Enviada',  color: 'bg-primary/15 text-d7-orange-t' },
  aceita:   { label: 'Aceita',   color: 'bg-emerald-500/15 text-emerald-300' },
  recusada: { label: 'Recusada', color: 'bg-red-500/15 text-red-300' },
};

const formatBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const AdminVmProposals: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  const { data: proposals, isLoading } = useQuery({
    queryKey: ['vm-proposals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vm_proposals' as any)
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vm_proposals' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vm-proposals'] });
      toast({ title: 'Proposta excluída' });
    },
    onError: (e: any) => toast({ title: 'Erro', description: e.message, variant: 'destructive' }),
  });

  const download = async (p: any) => {
    setDownloading(p.id);
    try {
      await downloadVmProposalPdf({
        proposalNumber: p.proposal_number,
        generatedAt: p.generated_at || p.created_at,
        validityDays: p.validity_days,
        clientName: p.client_name,
        clientDocument: p.client_document || undefined,
        clientContact: p.client_contact || undefined,
        clientEmail: p.client_email || undefined,
        salesRepName: p.sales_rep_name,
        salesRepEmail: p.sales_rep_email || undefined,
        vms: p.vms || [],
        planos: p.planos || [],
        activationFee: Number(p.activation_fee) || 0,
        notes: p.notes || undefined,
        integrityHash: p.integrity_hash || 'sem-hash'.padEnd(64, '0'),
      });
    } catch (e: any) {
      toast({ title: 'Erro ao gerar PDF', description: e.message, variant: 'destructive' });
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Propostas Locação de VMs</h2>
        <p className="text-muted-foreground">Gere propostas de locação de máquinas virtuais gerenciadas.</p>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{proposals?.length || 0} proposta(s)</p>
        <Button onClick={() => { setEditing(null); setOpen(true); }} className="bg-primary hover:bg-d7-orange-d">
          <FilePlus className="w-4 h-4 mr-2" /> Nova Proposta VM
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-d7-orange-t" /></div>
      ) : !proposals?.length ? (
        <Card><CardContent className="py-16 text-center">
          <FileText className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhuma proposta criada ainda</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {proposals.map((p) => {
            const st = STATUS_LABELS[p.status] || STATUS_LABELS.rascunho;
            const menor = (p.planos || []).reduce((m: number, x: any) => (m === 0 || x.mensal < m ? x.mensal : m), 0);
            return (
              <Card key={p.id}>
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-d7-orange-t">{p.proposal_number}</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded ${st.color}`}>{st.label}</span>
                      {p.locked && <span className="text-[11px] inline-flex items-center gap-1 text-amber-400"><Lock className="w-3 h-3" /> travada</span>}
                    </div>
                    <p className="font-semibold text-foreground truncate">{p.client_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(p.vms || []).length} VM(s) · A partir de <strong>{formatBRL(menor)}</strong>/mês ·{' '}
                      {new Date(p.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {p.integrity_hash && (
                      <Button size="icon" variant="ghost" onClick={() => download(p)} disabled={downloading === p.id} title="Baixar PDF">
                        {downloading === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                      </Button>
                    )}
                    {!p.locked && (
                      <Button size="icon" variant="ghost" onClick={() => { setEditing(p); setOpen(true); }} title="Editar">
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {p.created_by === user?.id && (
                      <Button size="icon" variant="ghost" className="text-red-400" onClick={() => {
                        if (confirm('Excluir esta proposta?')) del.mutate(p.id);
                      }} title="Excluir">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => { if (!o) { setOpen(false); setEditing(null); } }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? `Editar — ${editing.proposal_number}` : 'Nova Proposta de Locação de VMs'}</DialogTitle>
          </DialogHeader>
          <VmProposalForm proposal={editing} onClose={() => { setOpen(false); setEditing(null); }} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminVmProposals;
