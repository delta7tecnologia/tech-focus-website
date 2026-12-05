import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, Link2, Loader2, Trash2, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface Props {
  proposalId: string;
}

const ROLE_LABEL: Record<string, string> = { cliente: 'Cliente', responsavel: 'Responsável / Decisor' };

const generateToken = () => {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
};

const ItSupportProposalSignatureLinksManager: React.FC<Props> = ({ proposalId }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [signerRole, setSignerRole] = useState<'cliente' | 'responsavel'>('cliente');

  const { data: links = [], isLoading } = useQuery({
    queryKey: ['it-support-proposal-signature-links', proposalId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('it_support_proposal_signature_links')
        .select('*')
        .eq('proposal_id', proposalId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!proposalId,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Não autenticado');
      const token = generateToken();
      const { error } = await (supabase as any).from('it_support_proposal_signature_links').insert({
        proposal_id: proposalId,
        token,
        signer_role: signerRole,
        signer_name: signerName || null,
        signer_email: signerEmail || null,
        created_by: user.id,
      });
      if (error) throw error;
      return token;
    },
    onSuccess: (token) => {
      const url = `${window.location.origin}/assinar-suporte/${token}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      toast({ title: 'Link gerado e copiado!', description: 'Cole no WhatsApp ou e-mail do signatário.' });
      setSignerName('');
      setSignerEmail('');
      qc.invalidateQueries({ queryKey: ['it-support-proposal-signature-links', proposalId] });
    },
    onError: (e: any) => toast({ title: 'Erro', description: e.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from('it_support_proposal_signature_links').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: 'Link removido' });
      qc.invalidateQueries({ queryKey: ['it-support-proposal-signature-links', proposalId] });
    },
  });

  const copyLink = (token: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/assinar-suporte/${token}`);
    toast({ title: 'Link copiado!' });
  };

  const getStatus = (link: any) => {
    if (link.signed_at) return { label: 'Assinado', icon: CheckCircle2, color: 'bg-emerald-500/15 text-emerald-300' };
    if (new Date(link.expires_at) < new Date()) return { label: 'Expirado', icon: XCircle, color: 'bg-red-500/15 text-red-300' };
    return { label: 'Pendente', icon: Clock, color: 'bg-amber-500/15 text-amber-300' };
  };

  return (
    <Card className="border-primary/30">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Link2 className="w-5 h-5 text-d7-orange-t" />
          <h4 className="font-semibold text-d7-orange-t">Links de assinatura remota</h4>
        </div>
        <p className="text-xs text-muted-foreground">
          Gere um link único (válido por 7 dias) para o cliente aceitar o contrato sem precisar fazer login.
        </p>

        <div className="grid sm:grid-cols-4 gap-2">
          <select
            value={signerRole}
            onChange={(e) => setSignerRole(e.target.value as any)}
            className="h-9 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="cliente">Cliente</option>
            <option value="responsavel">Responsável / Decisor</option>
          </select>
          <Input placeholder="Nome (opcional)" value={signerName} onChange={(e) => setSignerName(e.target.value)} className="h-9" />
          <Input placeholder="E-mail (opcional)" value={signerEmail} onChange={(e) => setSignerEmail(e.target.value)} className="h-9" />
          <Button
            type="button"
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
            className="bg-primary hover:bg-d7-orange-d h-9"
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Link2 className="w-4 h-4 mr-2" />Gerar link</>}
          </Button>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Carregando...</p>
        ) : links.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">Nenhum link de assinatura gerado.</p>
        ) : (
          <div className="border rounded-md divide-y">
            {links.map((link: any) => {
              const status = getStatus(link);
              const StatusIcon = status.icon;
              return (
                <div key={link.id} className="p-3 flex flex-wrap items-center gap-3 text-sm">
                  <Badge variant="outline">{ROLE_LABEL[link.signer_role]}</Badge>
                  <span className="font-medium text-foreground">{link.signer_name || '—'}</span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${status.color}`}>
                    <StatusIcon className="w-3 h-3" /> {status.label}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {link.signed_at
                      ? `Assinou ${new Date(link.signed_at).toLocaleString('pt-BR')}`
                      : `Expira ${new Date(link.expires_at).toLocaleDateString('pt-BR')}`}
                  </span>
                  {!link.signed_at && (
                    <Button type="button" size="sm" variant="outline" onClick={() => copyLink(link.token)}>
                      <Copy className="w-3 h-3 mr-1" /> Copiar
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="ghost" onClick={() => deleteMutation.mutate(link.id)}>
                    <Trash2 className="w-3 h-3 text-red-400" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ItSupportProposalSignatureLinksManager;
