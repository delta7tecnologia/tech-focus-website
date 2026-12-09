import React, { useCallback, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Download, Trash2, FileText, LogOut, Search, Monitor, FileSignature, ExternalLink, Link2, Briefcase, Server, HardDrive } from 'lucide-react';
import PatrimoniosModulo from '@/components/patrimonios/PatrimoniosModulo';
import TechReports from './reports/TechReports';
import PropostasModulo from '@/components/propostas/PropostasModulo';
import { AvisoPedidos, ContadorPedidos, usePedidosNovos } from '@/components/propostas/AvisoPedidos';
import type { Tipo } from '@/components/propostas/modelo';

const ABA_DO_TIPO: Record<Tipo, string> = { backup: 'proposals', suporte: 'it-support', servidor: 'server-rental', vm: 'vm-proposals' };
import { usePermissoes, type Permissao } from '@/lib/permissoes';
import UploadOrLinkInput, { detectExternalProvider, type SourceMode } from './UploadOrLinkInput';

const ABA =
  'gap-2 rounded-lg px-3.5 py-2 text-muted-foreground hover:text-foreground data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-[0_6px_18px_rgba(249,115,22,0.3)]';

const TechFileManager = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Geral');
  const [file, setFile] = useState<File | null>(null);
  const [sourceMode, setSourceMode] = useState<SourceMode>('upload');
  const [externalUrl, setExternalUrl] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { pode, carregando: carregandoPerm } = usePermissoes();
  const [abaAtual, setAbaAtual] = useState('files');
  const { porTipo } = usePedidosNovos();
  const PERM_DA_ABA: Record<string, Permissao> = {
    files: 'arquivos.ver', assets: 'patrimonio.ver', reports: 'laudos.ver',
    proposals: 'propostas.ver', 'it-support': 'propostas.ver', 'server-rental': 'propostas.ver', 'vm-proposals': 'propostas.ver',
  };
  // Se a aba aberta não é permitida para o cargo, vai para a primeira que for.
  useEffect(() => {
    if (carregandoPerm) return;
    const permitida = (a: string) => pode(PERM_DA_ABA[a]);
    if (permitida(abaAtual)) return;
    const primeira = Object.keys(PERM_DA_ABA).find(permitida);
    if (primeira) setAbaAtual(primeira);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carregandoPerm, abaAtual, pode]);
  const abrirPedidos = useCallback((t: Tipo) => {
    setAbaAtual(ABA_DO_TIPO[t]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const { data: files, isLoading } = useQuery({
    queryKey: ['technical-files'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('technical_files')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!title.trim()) throw new Error('Preencha o título.');

      if (sourceMode === 'external') {
        const url = externalUrl.trim();
        if (!url) throw new Error('Informe a URL do arquivo externo.');
        if (!/^https?:\/\//i.test(url)) throw new Error('A URL deve começar com http:// ou https://');

        const { error: dbError } = await supabase.from('technical_files').insert({
          title: title.trim(),
          description: description.trim() || null,
          category: category.trim() || 'Geral',
          uploaded_by: user!.id,
          is_external: true,
          external_url: url,
          external_provider: detectExternalProvider(url),
          file_path: null,
          file_name: null,
          file_size: null,
          mime_type: null,
        });
        if (dbError) throw dbError;
        return;
      }

      if (!file) throw new Error('Selecione um arquivo.');
      const fileExt = file.name.split('.').pop();
      const filePath = `${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('technical-files')
        .upload(filePath, file);
      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from('technical_files').insert({
        title: title.trim(),
        description: description.trim() || null,
        file_path: filePath,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        category: category.trim() || 'Geral',
        uploaded_by: user!.id,
        is_external: false,
      });
      if (dbError) throw dbError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technical-files'] });
      toast({ title: 'Arquivo registrado com sucesso!' });
      setIsUploadOpen(false);
      setTitle('');
      setDescription('');
      setCategory('Geral');
      setFile(null);
      setExternalUrl('');
      setSourceMode('upload');
    },
    onError: (error: any) => {
      toast({ title: 'Erro ao registrar', description: error.message, variant: 'destructive' });
    },
  });

  const handleDownload = async (f: any) => {
    if (f.is_external && f.external_url) {
      window.open(f.external_url, '_blank', 'noopener,noreferrer');
      return;
    }
    const { data, error } = await supabase.storage
      .from('technical-files')
      .download(f.file_path);
    if (error) {
      toast({ title: 'Erro ao baixar arquivo', variant: 'destructive' });
      return;
    }
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = f.file_name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteMutation = useMutation({
    mutationFn: async ({ id, filePath, isExternal }: { id: string; filePath: string | null; isExternal: boolean }) => {
      if (!isExternal && filePath) {
        await supabase.storage.from('technical-files').remove([filePath]);
      }
      const { error } = await supabase.from('technical_files').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technical-files'] });
      toast({ title: 'Arquivo removido!' });
    },
  });

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const filtered = files?.filter(
    (f) =>
      f.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (f.file_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (f.external_url || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (f.category || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-lg font-bold uppercase text-white">
            {(user?.user_metadata?.full_name || user?.email || 'T')[0]}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">Técnico conectado</p>
            <h2 className="truncate text-lg font-bold text-foreground">{user?.user_metadata?.full_name || user?.email}</h2>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" /> Sair
          </Button>
        </div>
      </div>

      {pode('propostas.ver') && <AvisoPedidos onAbrir={abrirPedidos} />}

      <Tabs value={abaAtual} onValueChange={setAbaAtual} className="w-full">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-border bg-card p-1.5">
          {pode('arquivos.ver') && (
            <TabsTrigger className={ABA} value="files">
              <FileText className="w-4 h-4" /> Arquivos
            </TabsTrigger>
          )}
          {pode('patrimonio.ver') && (
            <TabsTrigger className={ABA} value="assets">
              <Monitor className="w-4 h-4" /> Patrimônios
            </TabsTrigger>
          )}
          {pode('laudos.ver') && (
            <TabsTrigger className={ABA} value="reports">
              <FileSignature className="w-4 h-4" /> Laudos
            </TabsTrigger>
          )}
          {pode('propostas.ver') && (
            <TabsTrigger className={ABA} value="proposals">
              <Briefcase className="w-4 h-4" /> Propostas Backup <ContadorPedidos n={porTipo.backup} />
            </TabsTrigger>
          )}
          {pode('propostas.ver') && (
            <TabsTrigger className={ABA} value="it-support">
              <Briefcase className="w-4 h-4" /> Propostas Suporte TI <ContadorPedidos n={porTipo.suporte} />
            </TabsTrigger>
          )}
          {pode('propostas.ver') && (
            <TabsTrigger className={ABA} value="server-rental">
              <Server className="w-4 h-4" /> Locação de Servidores <ContadorPedidos n={porTipo.servidor} />
            </TabsTrigger>
          )}
          {pode('propostas.ver') && (
            <TabsTrigger className={ABA} value="vm-proposals">
              <HardDrive className="w-4 h-4" /> Propostas VMs <ContadorPedidos n={porTipo.vm} />
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="files" className="space-y-4 mt-4">
          <div className="flex gap-2">
            {pode('arquivos.enviar') && (
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="w-4 h-4 mr-2" /> Adicionar Arquivo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adicionar Arquivo</DialogTitle>
                </DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); uploadMutation.mutate(); }} className="space-y-4">
                  <div>
                    <Label>Título *</Label>
                    <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Descrição</Label>
                    <Input value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>
                  <div>
                    <Label>Categoria</Label>
                    <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Geral" />
                  </div>
                  <div>
                    <Label>Origem do arquivo *</Label>
                    <UploadOrLinkInput
                      mode={sourceMode}
                      onModeChange={setSourceMode}
                      externalUrl={externalUrl}
                      onExternalUrlChange={setExternalUrl}
                      onFileChange={setFile}
                      selectedFileName={file?.name}
                      fileLabel="Selecionar arquivo"
                      helpText="Use 'Link externo' para apontar para arquivos no OneDrive, Google Drive, Dropbox, etc. — sem usar o armazenamento interno."
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button type="button" variant="outline" onClick={() => setIsUploadOpen(false)}>Cancelar</Button>
                    <Button type="submit" disabled={uploadMutation.isPending}>
                      {uploadMutation.isPending ? 'Salvando...' : 'Salvar'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            )}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/80" />
            <Input
              className="pl-10"
              placeholder="Buscar arquivos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground">Carregando...</div>
          ) : !filtered?.length ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 text-muted-foreground/60 mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum arquivo encontrado</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filtered.map((f) => (
                <Card key={f.id}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-10 h-10 bg-primary/15 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-d7-orange-t" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-foreground truncate">{f.title}</p>
                            {f.is_external && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded">
                                <Link2 className="w-3 h-3" /> {f.external_provider || 'Externo'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {f.is_external ? f.external_url : `${f.file_name} · ${formatSize(f.file_size)}`}
                          </p>
                          {f.description && <p className="text-sm text-muted-foreground mt-1">{f.description}</p>}
                          <span className="inline-block text-xs bg-primary/10 text-d7-orange-t px-2 py-0.5 rounded mt-1">
                            {f.category}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button size="icon" variant="ghost" onClick={() => handleDownload(f)} title={f.is_external ? 'Abrir link externo' : 'Baixar arquivo'}>
                          {f.is_external ? <ExternalLink className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                        </Button>
                        {f.uploaded_by === user?.id && pode('arquivos.excluir') && (
                          <Button size="icon" variant="ghost" className="text-red-400" onClick={() => deleteMutation.mutate({ id: f.id, filePath: f.file_path, isExternal: f.is_external })}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="assets" className="mt-4">
          <PatrimoniosModulo />
        </TabsContent>

        <TabsContent value="reports" className="mt-4">
          <TechReports />
        </TabsContent>

        <TabsContent value="proposals" className="mt-4">
          <PropostasModulo tipo="backup" />
        </TabsContent>

        <TabsContent value="it-support" className="mt-4">
          <PropostasModulo tipo="suporte" />
        </TabsContent>

        <TabsContent value="server-rental" className="mt-4">
          <PropostasModulo tipo="servidor" />
        </TabsContent>

        <TabsContent value="vm-proposals" className="mt-4">
          <PropostasModulo tipo="vm" />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TechFileManager;
