import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { FilePlus, Edit, Trash2, FileDown, Loader2, Lock, FileText } from 'lucide-react';
import ItSupportProposalForm from './ItSupportProposalForm';
import { downloadItSupportProposalPdf } from '@/utils/itSupportProposalPdf';
import { formatBRL } from '@/lib/itSupportContent';
import { normalizeItSupportContent } from '@/lib/itSupportContent';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  rascunho: { label: 'Rascunho', color: 'bg-muted text-d7-soft' },
  enviada: { label: 'Enviada', color: 'bg-primary/15 text-d7-orange-t' },
  aceita: { label: 'Aceita', color: 'bg-emerald-500/15 text-emerald-300' },
  recusada: { label: 'Recusada', color: 'bg-red-500/15 text-red-300' },
};

const ItSupportProposals: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  const { data: proposals, isLoading } = useQuery({
    queryKey: ['it-support-proposals'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('it_support_proposals')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('it_support_proposals').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['it-support-proposals'] });
      toast({ title: 'Proposta excluída' });
    },
    onError: (e: any) => toast({ title: 'Erro ao excluir', description: e.message, variant: 'destructive' }),
  });

  const handleDownload = async (p: any, template: 'modelo01' | 'modelo02' = 'modelo01') => {
    setDownloading(p.id);
    try {
      await downloadItSupportProposalPdf({
        proposalNumber: p.proposal_number,
        generatedAt: p.generated_at,
        validityDays: p.validity_days,
        contractMonths: p.contract_months,
        clientName: p.client_name,
        clientDocument: p.client_document || undefined,
        clientContact: p.client_contact || undefined,
        clientEmail: p.client_email || undefined,
        clientAddress: p.client_address || undefined,
        salesRepName: p.sales_rep_name,
        salesRepEmail: p.sales_rep_email || undefined,
        items: (p.items as any) || [],
        setupFee: Number(p.setup_fee) || 0,
        discount: Number(p.discount) || 0,
        notes: p.notes || undefined,
        integrityHash: p.integrity_hash || '',
        sections: p.sections || undefined,
        showAltatekLogo: p.show_altatek_logo ?? false,
        template,
        featuredClients: Array.isArray(p.featured_clients) ? p.featured_clients : [],
        customContent: normalizeItSupportContent(p.custom_content),
      });
    } catch (e: any) {
      toast({ title: 'Erro ao gerar PDF', description: e.message, variant: 'destructive' });
    } finally {
      setDownloading(null);
    }
  };

  const openNew = () => { setEditing(null); setIsFormOpen(true); };
  const openEdit = (p: any) => { setEditing(p); setIsFormOpen(true); };
  const closeForm = () => { setIsFormOpen(false); setEditing(null); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-foreground">Propostas — Suporte de TI Mensal</h3>
          <p className="text-sm text-muted-foreground">Contratos de suporte técnico mensal para empresas.</p>
        </div>
        <Button onClick={openNew} className="bg-primary hover:bg-d7-orange-d">
          <FilePlus className="w-4 h-4 mr-2" /> Nova Proposta
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-d7-orange-t" /></div>
      ) : !proposals?.length ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhuma proposta criada ainda</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {proposals.map((p: any) => {
            const st = STATUS_LABELS[p.status] || STATUS_LABELS.rascunho;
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
                      Mensal: <strong>{formatBRL(Number(p.monthly_total) || 0)}</strong> · Setup: {formatBRL(Number(p.setup_fee) || 0)} · {p.contract_months} meses ·{' '}
                      {new Date(p.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {p.integrity_hash && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" disabled={downloading === p.id} title="Baixar PDF">
                            {downloading === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleDownload(p, 'modelo01')}>
                            Modelo 01 — Premium (com QR)
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownload(p, 'modelo02')}>
                            Modelo 02 — Editorial (impressão)
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                    {!p.locked && (
                      <Button size="icon" variant="ghost" onClick={() => openEdit(p)} title="Editar">
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {p.created_by === user?.id && (
                      <Button size="icon" variant="ghost" className="text-red-400" onClick={() => {
                        if (confirm('Excluir esta proposta?')) deleteMutation.mutate(p.id);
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

      <Dialog open={isFormOpen} onOpenChange={(o) => !o && closeForm()}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? `Editar Proposta — ${editing.proposal_number}` : 'Nova Proposta de Suporte de TI'}</DialogTitle>
          </DialogHeader>
          <ItSupportProposalForm proposal={editing} onClose={closeForm} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ItSupportProposals;
