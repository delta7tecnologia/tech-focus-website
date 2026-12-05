import CnpjInput from '@/components/CnpjInput';
import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Save, FileDown, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import ProposalItemsEditor, { type EditableItem } from './ProposalItemsEditor';
import ProposalSignatureLinksManager from './ProposalSignatureLinksManager';
import ClientShowcasePicker, { fetchFeaturedClients, type FeaturedClient } from './ClientShowcasePicker';
import ProposalContentEditor from './ProposalContentEditor';
import {
  ACTIVATION_FEE_DEFAULT,
  VALIDITY_DAYS_DEFAULT,
  DEFAULT_SECTIONS,
  COMPACT_SECTIONS,
  MINIMAL_SECTIONS,
  SECTION_LABELS,
  type ProposalSections,
  getDefaultProposalContent,
  normalizeProposalContent,
  type ProposalCustomContent,
} from '@/lib/proposalContent';
import { validateDocument, formatDocument } from '@/lib/validators/document';
import { sha256Hex } from '@/utils/reportHash';
import { downloadCommercialProposalPdf, previewCommercialProposalPdf } from '@/utils/commercialProposalPdf';
import { downloadModelo03, previewModelo03 } from '@/utils/commercialProposalPdfModelo03';

interface Props {
  proposal?: any;
  onClose: () => void;
}

const ProposalForm: React.FC<Props> = ({ proposal, onClose }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEdit = !!proposal;

  const [clientName, setClientName] = useState(proposal?.client_name || '');
  const [clientDocument, setClientDocument] = useState(proposal?.client_document || '');
  const [clientContact, setClientContact] = useState(proposal?.client_contact || '');
  const [clientEmail, setClientEmail] = useState(proposal?.client_email || '');
  const [clientAddress, setClientAddress] = useState(proposal?.client_address || '');
  const [salesRepName, setSalesRepName] = useState(proposal?.sales_rep_name || '');
  const [salesRepEmail, setSalesRepEmail] = useState(proposal?.sales_rep_email || '');
  const [validityDays, setValidityDays] = useState<number>(proposal?.validity_days ?? VALIDITY_DAYS_DEFAULT);
  const [notes, setNotes] = useState(proposal?.notes || '');
  const [customContent, setCustomContent] = useState<ProposalCustomContent>(() => normalizeProposalContent(proposal?.custom_content));
  const [showAltatekLogo, setShowAltatekLogo] = useState<boolean>(proposal?.show_altatek_logo ?? false);
  const [items, setItems] = useState<EditableItem[]>(
    proposal?.items?.length ? proposal.items : [],
  );
  const [activationFee, setActivationFee] = useState<number>(proposal?.activation_fee ?? ACTIVATION_FEE_DEFAULT);
  const [discount, setDiscount] = useState<number>(proposal?.discount ?? 0);
  const [sections, setSections] = useState<ProposalSections>({
    ...DEFAULT_SECTIONS,
    ...(proposal?.sections || {}),
  });
  const [featuredClients, setFeaturedClients] = useState<FeaturedClient[]>(
    Array.isArray(proposal?.featured_clients) ? proposal.featured_clients : [],
  );
  const featuredClientIds = featuredClients.map((c) => c.id);
  const handleFeaturedClientsChange = async (ids: string[]) => {
    const list = await fetchFeaturedClients(ids);
    setFeaturedClients(list);
  };

  const toggleSection = (key: keyof ProposalSections) =>
    setSections((s) => ({ ...s, [key]: !s[key] }));

  const [previewPages, setPreviewPages] = useState<string[] | null>(null);
  const [previewLoading, setPreviewLoading] = useState<false | 'modelo01' | 'modelo02' | 'modelo03'>(false);
  const [previewTemplate, setPreviewTemplate] = useState<'modelo01' | 'modelo02' | 'modelo03'>('modelo03');

  const handlePreview = async (template: 'modelo01' | 'modelo02' | 'modelo03') => {
    console.log('[Preview] clicked:', template);
    const err = validateForm();
    if (err) {
      console.log('[Preview] validation error:', err);
      toast({ title: 'Nao foi possivel gerar a previa', description: err, variant: 'destructive' });
      return;
    }
    console.log('[Preview] validation ok, building PDF...');
    setPreviewLoading(template);
    setPreviewTemplate(template);
    try {
      const payload = buildPayload();
      const pdfData = {
        proposalNumber: proposal?.proposal_number || 'PREVIA',
        generatedAt: new Date().toISOString(),
        validityDays: payload.validity_days,
        clientName: payload.client_name,
        clientDocument: payload.client_document || undefined,
        clientContact: payload.client_contact || undefined,
        clientEmail: payload.client_email || undefined,
        clientAddress: payload.client_address || undefined,
        salesRepName: payload.sales_rep_name,
        salesRepEmail: payload.sales_rep_email || undefined,
        items: payload.items as any,
        activationFee: payload.activation_fee,
        discount: payload.discount,
        notes: payload.notes || undefined,
        integrityHash: proposal?.integrity_hash || 'previa-sem-hash-de-integridade'.padEnd(64, '0'),
        sections,
        showAltatekLogo,
        featuredClients,
        customContent,
      };
      let pages: string[];
      if (template === 'modelo03') {
        console.log('[Preview] calling previewModelo03...');
        pages = await previewModelo03(pdfData);
        console.log('[Preview] previewModelo03 done, pages:', pages.length);
      } else {
        pages = await previewCommercialProposalPdf({ ...pdfData, template });
      }
      setPreviewPages(pages);
    } catch (e: any) {
      console.error('[Preview] error:', e);
      toast({ title: 'Erro na previa', description: e.message, variant: 'destructive' });
    } finally {
      setPreviewLoading(false);
    }
  };

  const docValidation = validateDocument(clientDocument);

  // Pre-preenche executivo com dados do perfil logado
  useEffect(() => {
    if (isEdit || !user) return;
    (async () => {
      const { data } = await supabase.from('profiles').select('full_name,email').eq('user_id', user.id).maybeSingle();
      if (data) {
        if (!salesRepName) setSalesRepName(data.full_name || '');
        if (!salesRepEmail) setSalesRepEmail(data.email || '');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const validateForm = (): string | null => {
    if (!clientName.trim()) return 'Informe o nome do cliente.';
    if (clientDocument && !docValidation.valid) return docValidation.message || 'Documento invalido.';
    if (!salesRepName.trim()) return 'Informe o executivo de vendas.';
    if (items.length === 0) return 'Adicione pelo menos um item ao cenario.';
    return null;
  };

  const buildPayload = () => {
    const monthlyTotal = items.reduce((s, i) => s + (i.qty || 0) * (i.unit_price || 0), 0) - (discount || 0);
    return {
      client_name: clientName.trim(),
      client_document: clientDocument ? formatDocument(clientDocument) : null,
      client_contact: clientContact.trim() || null,
      client_email: clientEmail.trim() || null,
      client_address: clientAddress.trim() || null,
      sales_rep_name: salesRepName.trim(),
      sales_rep_email: salesRepEmail.trim() || null,
      validity_days: validityDays || VALIDITY_DAYS_DEFAULT,
      notes: notes.trim() || null,
      items: items.filter((i) => i.description.trim() && i.qty > 0),
      activation_fee: activationFee,
      discount,
      monthly_total: monthlyTotal,
      setup_total: activationFee,
      sections: sections as any,
      show_altatek_logo: showAltatekLogo,
      featured_clients: featuredClients as any,
      custom_content: customContent as any,
    };
  };

  const saveMutation = useMutation({
    mutationFn: async (opts: { finalize: boolean }) => {
      const err = validateForm();
      if (err) throw new Error(err);
      const payload = buildPayload();

      if (isEdit) {
        const update: any = { ...payload };
        if (opts.finalize) {
          update.is_draft = false;
          update.status = 'enviada';
          update.generated_at = new Date().toISOString();
          update.integrity_hash = await sha256Hex(JSON.stringify(payload) + '|' + (proposal.proposal_number || '') + '|' + new Date().toISOString());
        }
        const { data, error } = await supabase
          .from('commercial_proposals')
          .update(update)
          .eq('id', proposal.id)
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const insert: any = {
          ...payload,
          created_by: user!.id,
          is_draft: !opts.finalize,
          status: opts.finalize ? 'enviada' : 'rascunho',
        };
        if (opts.finalize) {
          insert.generated_at = new Date().toISOString();
          insert.integrity_hash = await sha256Hex(JSON.stringify(payload) + '|' + user!.id + '|' + insert.generated_at);
        }
        const { data, error } = await supabase
          .from('commercial_proposals')
          .insert(insert)
          .select()
          .single();
        if (error) throw error;
        return data;
      }
    },
    onSuccess: async (data: any, vars) => {
      queryClient.invalidateQueries({ queryKey: ['commercial-proposals'] });
      toast({ title: vars.finalize ? 'Proposta gerada' : 'Rascunho salvo' });
      if (vars.finalize) {
        try {
          const pdfData = {
            proposalNumber: data.proposal_number,
            generatedAt: data.generated_at,
            validityDays: data.validity_days,
            clientName: data.client_name,
            clientDocument: data.client_document || undefined,
            clientContact: data.client_contact || undefined,
            clientEmail: data.client_email || undefined,
            clientAddress: data.client_address || undefined,
            salesRepName: data.sales_rep_name,
            salesRepEmail: data.sales_rep_email || undefined,
            items: (data.items as EditableItem[]) || [],
            activationFee: Number(data.activation_fee) || 0,
            discount: Number(data.discount) || 0,
            notes: data.notes || undefined,
            integrityHash: data.integrity_hash || '',
            sections: (data.sections as ProposalSections) || sections,
            showAltatekLogo: data.show_altatek_logo ?? showAltatekLogo,
            featuredClients: (Array.isArray(data.featured_clients) ? data.featured_clients : featuredClients) as any,
            customContent: normalizeProposalContent(data.custom_content as any),
          };
          await downloadModelo03(pdfData);
        } catch (pdfErr: any) {
          console.error('Falha ao gerar PDF apos salvar proposta:', pdfErr);
          toast({
            title: 'Proposta salva, mas falhou ao gerar PDF',
            description: `${pdfErr?.message || 'Erro desconhecido'}. Voce pode baixar o PDF novamente pela lista de propostas.`,
            variant: 'destructive',
          });
        }
      }
      onClose();
    },
    onError: (e: any) => {
      const msg = e?.message || String(e) || 'Erro desconhecido';
      const hint = /load failed|failed to fetch|network/i.test(msg)
        ? ' Verifique sua conexao e tente novamente.'
        : '';
      toast({ title: 'Erro ao salvar proposta', description: msg + hint, variant: 'destructive' });
    },
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <h3 className="text-lg font-bold text-d7-orange-t">Identificacao do Cliente</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2">
              <Label>Nome / Razao Social *</Label>
              <Input value={clientName} onChange={(e) => setClientName(e.target.value)} required />
            </div>
            <div>
              <Label>CNPJ / CPF</Label>
              <CnpjInput onEmpresa={(c) => { setClientName(c.empresa); if (c.email) setClientEmail(c.email); if (c.endereco) setClientAddress(c.endereco); }}
                value={clientDocument}
                onChange={(e) => setClientDocument(e.target.value)}
                placeholder="00.000.000/0001-00"
                onBlur={() => {
                  if (clientDocument && docValidation.valid && !docValidation.empty) {
                    setClientDocument(formatDocument(clientDocument));
                  }
                }}
              />
              {clientDocument && !docValidation.valid && (
                <p className="text-xs text-red-400 mt-1">{docValidation.message}</p>
              )}
              {clientDocument && docValidation.valid && !docValidation.empty && (
                <p className="text-xs text-emerald-400 mt-1">{docValidation.type.toUpperCase()} valido</p>
              )}
            </div>
            <div>
              <Label>Contato</Label>
              <Input value={clientContact} onChange={(e) => setClientContact(e.target.value)} placeholder="Nome / telefone" />
            </div>
            <div>
              <Label>E-mail</Label>
              <Input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
            </div>
            <div>
              <Label>Endereco</Label>
              <Input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h3 className="text-lg font-bold text-d7-orange-t">Executivo de Vendas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label>Nome *</Label>
              <Input value={salesRepName} onChange={(e) => setSalesRepName(e.target.value)} required />
            </div>
            <div>
              <Label>E-mail Delta7</Label>
              <Input type="email" value={salesRepEmail} onChange={(e) => setSalesRepEmail(e.target.value)} />
            </div>
            <div>
              <Label>Validade da proposta (dias)</Label>
              <Input type="number" min={1} value={validityDays} onChange={(e) => setValidityDays(Number(e.target.value))} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h3 className="text-lg font-bold text-d7-orange-t">Cenario com Backup Online</h3>
          <ProposalItemsEditor
            items={items}
            onChange={setItems}
            discount={discount}
            onDiscountChange={setDiscount}
            activationFee={activationFee}
            onActivationFeeChange={setActivationFee}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h3 className="text-lg font-bold text-d7-orange-t">Conteudo do PDF</h3>
              <p className="text-xs text-muted-foreground mt-1">Marque as secoes que deseja incluir. Quanto menos secoes, mais curto o documento.</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setSections(MINIMAL_SECTIONS)}>Apenas comercial</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setSections(COMPACT_SECTIONS)}>Enxuta</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setSections(DEFAULT_SECTIONS)}>Padrao</Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
            {SECTION_LABELS.map(({ key, label, hint }) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 rounded-md border border-border hover:border-primary/60 cursor-pointer transition-colors"
              >
                <Checkbox checked={sections[key]} onCheckedChange={() => toggleSection(key)} />
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">{label}</div>
                  <div className="text-xs text-muted-foreground">{hint}</div>
                </div>
              </label>
            ))}
          </div>

          <div className="pt-3 border-t mt-2">
            <label className="flex items-center gap-3 p-3 rounded-md border border-border hover:border-primary/60 cursor-pointer transition-colors">
              <Checkbox checked={showAltatekLogo} onCheckedChange={(v) => setShowAltatekLogo(!!v)} />
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">Exibir selo "Revenda Autorizada Altatek"</div>
                <div className="text-xs text-muted-foreground">Inclui a logo Altatek na capa do PDF (use apenas para clientes em que essa parceria e relevante).</div>
              </div>
            </label>
          </div>
          <ProposalContentEditor value={customContent} onChange={(value) => setCustomContent(value as ProposalCustomContent)} onReset={() => setCustomContent(getDefaultProposalContent())} mode="backup" />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <ClientShowcasePicker
            selectedIds={featuredClientIds}
            onChange={handleFeaturedClientsChange}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h3 className="text-lg font-bold text-d7-orange-t">Observacoes</h3>
          <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Informacoes adicionais para o cliente (opcional)" />
        </CardContent>
      </Card>

      {isEdit && proposal?.id && !proposal?.is_draft && (
        <ProposalSignatureLinksManager proposalId={proposal.id} />
      )}

      <div className="flex flex-wrap gap-2 justify-end sticky bottom-0 bg-card py-3 border-t">
        <Button variant="outline" onClick={onClose} disabled={saveMutation.isPending}>Cancelar</Button>
        <Button variant="outline" onClick={() => handlePreview('modelo03')} disabled={!!previewLoading || saveMutation.isPending}>
          {previewLoading === 'modelo03' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Eye className="w-4 h-4 mr-2" />}
          Previa do PDF
        </Button>
        <Button variant="outline" onClick={() => saveMutation.mutate({ finalize: false })} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Salvar Rascunho
        </Button>
        <Button onClick={() => saveMutation.mutate({ finalize: true })} disabled={saveMutation.isPending} className="bg-primary hover:bg-d7-orange-d">
          {saveMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileDown className="w-4 h-4 mr-2" />}
          Finalizar e Gerar PDF
        </Button>
      </div>

      <Dialog open={!!previewPages} onOpenChange={(o) => { if (!o) setPreviewPages(null); }}>
        <DialogContent className="max-w-5xl w-[95vw] h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-6 py-3 border-b flex-row items-center justify-between gap-4 space-y-0">
            <DialogTitle className="text-d7-orange-t">
              Previa da Proposta {previewPages ? `- ${previewPages.length} pagina(s)` : ''}
            </DialogTitle>
            <span className="text-xs text-muted-foreground mr-8">Visualizacao aproximada - finalize para baixar o PDF</span>
          </DialogHeader>
          <div className="flex-1 overflow-auto bg-muted p-4">
            <div className="mx-auto max-w-3xl space-y-4">
              {previewPages?.map((src, i) => (
                src.startsWith('data:application/pdf') ? (
                  <iframe
                    key={i}
                    src={src}
                    className="w-full bg-white shadow-lg rounded"
                    style={{ height: '80vh' }}
                    title="Previa PDF"
                  />
                ) : (
                  <img
                    key={i}
                    src={src}
                    alt={`Pagina ${i + 1}`}
                    className="w-full block bg-white shadow-lg rounded"
                  />
                )
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProposalForm;
