import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Search, FileText, Trash2, Download, Loader2, Monitor, Pencil } from 'lucide-react';
import { downloadReportPdf, type ReportPhoto } from '@/utils/reportPdf';
import { downloadAdvancedReportPdf } from '@/utils/reportPdfAdvanced';

const statusColor = (s: string) =>
  s === 'Resolvido' ? 'bg-emerald-500/15 text-emerald-400'
  : s === 'Condenado' ? 'bg-red-500/15 text-red-400'
  : 'bg-amber-500/15 text-amber-400';

interface Props {
  onEditDraft?: (draft: any) => void;
}

const ReportList: React.FC<Props> = ({ onEditDraft }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const { data: perms = { isAdmin: false, canEditReports: false } } = useQuery({
    queryKey: ['technical-reports-perms', user?.id],
    queryFn: async () => {
      if (!user) return { isAdmin: false, canEditReports: false };
      const [{ data: roleData }, { data: profileData }] = await Promise.all([
        supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
        supabase.from('profiles').select('can_edit_reports').eq('user_id', user.id).maybeSingle(),
      ]);
      return {
        isAdmin: roleData?.role === 'admin',
        canEditReports: !!(profileData as any)?.can_edit_reports,
      };
    },
    enabled: !!user,
  });
  const { isAdmin, canEditReports } = perms;

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['technical-reports'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('technical_reports')
        .select('*')
        .order('generated_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filtered = reports.filter((r: any) => {
    const q = search.toLowerCase();
    return (
      r.report_number.toLowerCase().includes(q) ||
      r.company_name.toLowerCase().includes(q) ||
      r.equipment.toLowerCase().includes(q)
    );
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const report = reports.find((r: any) => r.id === id);
      // Remove apenas fotos internas do storage
      if (report?.photos && Array.isArray(report.photos) && report.photos.length > 0) {
        const paths = (report.photos as Array<any>)
          .filter((p) => !p.external && p.path)
          .map((p) => p.path);
        if (paths.length > 0) {
          await supabase.storage.from('report-photos').remove(paths);
        }
      }
      const { error } = await supabase.from('technical_reports').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technical-reports'] });
      toast({ title: 'Laudo excluído.' });
      setDeleteId(null);
    },
    onError: (e: any) => {
      toast({ title: 'Erro ao excluir', description: e.message, variant: 'destructive' });
    },
  });

  const handleDownload = async (r: any) => {
    setDownloadingId(r.id);
    try {
      const photos: ReportPhoto[] = [];
      for (const p of (r.photos || []) as Array<any>) {
        if (p.external && p.url) {
          photos.push({
            dataUrl: '',
            caption: p.caption || '',
            external: true,
            externalUrl: p.url,
            externalProvider: p.provider || 'Externo',
          });
          continue;
        }
        if (!p.path) continue;
        const { data } = await supabase.storage.from('report-photos').download(p.path);
        if (data) {
          const dataUrl = await new Promise<string>((res, rej) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result as string);
            reader.onerror = rej;
            reader.readAsDataURL(data);
          });
          photos.push({ dataUrl, caption: p.caption });
        }
      }

      // Busca assinaturas remotas (links já assinados) para garantir prioridade no PDF
      const { data: links } = await supabase
        .from('report_signature_links')
        .select('signer_role, signer_name, signature_data, signed_at')
        .eq('report_id', r.id)
        .not('signed_at', 'is', null)
        .order('signed_at', { ascending: true });
      const remoteSigs: any = {};
      for (const lk of (links || [])) {
        if (!lk.signature_data) continue;
        if (lk.signer_role === 'gestor') {
          remoteSigs.assinaturaGestor = lk.signature_data;
          if (lk.signer_name) remoteSigs.gestorNome = lk.signer_name;
        } else if (lk.signer_role === 'cliente') {
          remoteSigs.assinaturaUsuario = lk.signature_data;
          if (lk.signer_name) remoteSigs.usuarioNome = lk.signer_name;
        }
      }

      if (r.report_type === 'equipamento') {
        const ident = r.triagem?.identificacao || {};
        const conc = r.conclusao || {};
        const fd = (r.form_data || {}) as any;
        // Prioridade: links remotos > form_data.signatures > form_data root > conclusao.assinaturas (legado)
        const ass = { ...(conc.assinaturas || {}), ...(fd.signatures || {}), ...remoteSigs };
        await downloadAdvancedReportPdf({
          reportNumber: r.report_number,
          generatedAt: r.generated_at,
          technicianName: r.technician_name,
          patrimonio: ident.patrimonio || '',
          marca: ident.marca || '',
          modelo: ident.modelo || '',
          tipo: ident.tipo || '',
          setor: ident.setor || '',
          unidade: ident.unidade || '',
          usuario: ident.usuario || '',
          contato: ident.contato || '',
          dataAquisicao: ident.dataAquisicao || '',
          garantia: ident.garantia || '',
          finalidades: ident.finalidades || [],
          finalidadeOutro: ident.finalidadeOutro || '',
          hardware: r.triagem?.hardware || [],
          software: r.triagem?.software || {
            so: { descricao: '', situacao: '', obs: '' },
            office: { descricao: '', situacao: '', obs: '' },
            antivirus: { descricao: '', situacao: '', obs: '' },
            especifico: { descricao: '', situacao: '', obs: '' },
            drivers: { descricao: '', situacao: '', obs: '' },
          },
          problemas: r.diagnostico?.problemas || [],
          estado: r.diagnostico?.estado || { conservacao: '', desempenho: '', seguranca: '', conectividade: '' },
          parecer: conc.parecer || '',
          parecerTexto: conc.parecerTexto || '',
          recomendacoes: conc.recomendacoes || [],
          observacoesFinais: conc.observacoesFinais || '',
          assinaturaTecnico: r.form_data?.assinaturaTecnico || ass.assinaturaTecnico || '',
          assinaturaGestor: r.form_data?.assinaturaGestor || ass.assinaturaGestor || '',
          assinaturaUsuario: r.form_data?.assinaturaUsuario || ass.assinaturaUsuario || '',
          gestorNome: ass.gestorNome || '',
          gestorCargo: ass.gestorCargo || '',
          usuarioNome: ass.usuarioNome || '',
          usuarioMatricula: ass.usuarioMatricula || '',
          photos,
          integrityHash: r.integrity_hash,
        });
      } else {
        await downloadReportPdf({
          reportNumber: r.report_number,
          technicianName: r.technician_name,
          companyName: r.company_name,
          equipment: r.equipment,
          generatedAt: r.generated_at,
          triagem: r.triagem,
          diagnostico: r.diagnostico,
          conclusao: r.conclusao,
          photos,
          integrityHash: r.integrity_hash,
        });
      }
    } catch (e: any) {
      toast({ title: 'Erro ao baixar laudo', description: e.message, variant: 'destructive' });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/80" />
        <Input
          className="pl-10"
          placeholder="Buscar por número, cliente ou equipamento..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/60 mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum laudo encontrado.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((r: any) => (
            <Card key={r.id}>
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-d7-orange-t">{r.report_number}</span>
                    <span className={`text-xs px-2 py-0.5 rounded inline-flex items-center gap-1 ${r.report_type === 'equipamento' ? 'bg-primary/15 text-d7-orange-t' : 'bg-muted text-d7-soft'}`}>
                      {r.report_type === 'equipamento'
                        ? <><Monitor className="w-3 h-3" /> Equipamento</>
                        : <><FileText className="w-3 h-3" /> Atendimento</>}
                    </span>
                    {r.is_draft ? (
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">RASCUNHO</span>
                    ) : (
                      <span className={`text-xs px-2 py-0.5 rounded ${statusColor(r.status_final)}`}>
                        {r.status_final}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-foreground truncate mt-1">{r.company_name}</p>
                  <p className="text-sm text-muted-foreground truncate">{r.equipment}</p>
                  <p className="text-xs text-muted-foreground/80 mt-1">
                    {new Date(r.generated_at).toLocaleString('pt-BR')} · {r.technician_name}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  {onEditDraft && (r.created_by === user?.id || isAdmin || canEditReports) && (
                    <Button size="sm" variant="outline" className="text-d7-orange-t" onClick={() => onEditDraft(r)}>
                      <Pencil className="w-4 h-4 mr-1" /> {r.is_draft ? 'Continuar' : 'Editar'}
                    </Button>
                  )}
                  {!r.is_draft && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(r)}
                      disabled={downloadingId === r.id}
                    >
                      {downloadingId === r.id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Download className="w-4 h-4" />}
                    </Button>
                  )}
                  {(r.created_by === user?.id || isAdmin) && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-400"
                      onClick={() => setDeleteId(r.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir laudo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação remove o laudo e suas fotos permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ReportList;
