import React, { useState } from 'react';
import { FileSignature, Loader2, Download } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { salvarContratoNaProposta, useInvalidarPropostas, type PropostaRow } from './api';
import { baixarContrato, criarSnapshot, type ContratoSnapshot, type DadosContratoExtra } from './contrato';
import { brl } from './modelo';

const CHAVE_CNPJ = 'd7-contrato-cnpj-contratada';
const campo = 'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring';

const hojeISO = () => new Date().toISOString().slice(0, 10);

/**
 * Gera o contrato de uma proposta. Se já existe contrato emitido, baixa a mesma
 * versão gravada (não regenera o texto), a menos que o usuário peça um novo.
 */
export default function ContratoDialog({ proposta, onFechar }: { proposta: PropostaRow; onFechar: () => void }) {
  const { toast } = useToast();
  const invalidar = useInvalidarPropostas();
  const existente: ContratoSnapshot | undefined = proposta.config?.contrato;
  const calculo = proposta.config?.calculo;
  const [refazer, setRefazer] = useState(!existente);
  const [ocupado, setOcupado] = useState(false);
  const [f, setF] = useState<DadosContratoExtra>(() => ({
    cnpjContratada: existente?.contratada.cnpj ?? localStorage.getItem(CHAVE_CNPJ) ?? '',
    endereco: existente?.contratante.endereco ?? '',
    representante: existente?.contratante.representante ?? proposta.cliente?.nome ?? '',
    cpfRepresentante: existente?.contratante.cpfRepresentante ?? '',
    prazoMeses: existente?.prazoMeses ?? (Number(proposta.config?.estado?.prazo) || 12),
    diaVencimento: existente?.diaVencimento ?? 10,
    inicio: existente?.inicio ?? hojeISO(),
  }));
  const set = <K extends keyof DadosContratoExtra>(k: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: typeof x[k] === 'number' ? Number(e.target.value) : e.target.value }));

  const baixarExistente = async () => {
    if (!existente) return;
    setOcupado(true);
    try { await baixarContrato(existente); } finally { setOcupado(false); }
  };

  const gerar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calculo) return;
    if (f.prazoMeses < 1 || f.diaVencimento < 1 || f.diaVencimento > 28) {
      toast({ title: 'Confira prazo e vencimento', description: 'Vencimento entre os dias 1 e 28.', variant: 'destructive' });
      return;
    }
    setOcupado(true);
    try {
      localStorage.setItem(CHAVE_CNPJ, f.cnpjContratada.trim());
      const snap = criarSnapshot({ numero: proposta.numero, tipo: proposta.tipo, cliente: proposta.cliente, calculo }, f);
      await salvarContratoNaProposta(proposta.id, { ...proposta.config, contrato: snap });
      invalidar(proposta.tipo);
      await baixarContrato(snap);
      toast({ title: 'Contrato gerado', description: `Nº ${snap.numero}` });
      onFechar();
    } catch (er) {
      toast({ title: 'Não foi possível gerar o contrato', description: er instanceof Error ? er.message : String(er), variant: 'destructive' });
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><FileSignature className="h-5 w-5 text-d7-orange" /> Contrato da proposta {proposta.numero}</DialogTitle>
          <DialogDescription>
            {proposta.cliente?.empresa || proposta.cliente?.nome} · {brl(Number(proposta.mensal))}/mês
          </DialogDescription>
        </DialogHeader>

        {!calculo ? (
          <p className="text-sm text-muted-foreground">Abra e salve a proposta no editor antes de gerar o contrato.</p>
        ) : existente && !refazer ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Contrato <b className="text-foreground">{existente.numero}</b> emitido em {new Date(existente.emissao).toLocaleDateString('pt-BR')}.
              Baixar novamente traz exatamente a mesma versão.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={baixarExistente} disabled={ocupado} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-d7-orange-d disabled:opacity-60">
                {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Baixar contrato
              </button>
              <button type="button" onClick={() => setRefazer(true)} className="rounded-lg border border-input px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary/60">
                Gerar nova versão
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={gerar} className="space-y-3">
            {existente && <p className="rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-600 dark:text-amber-300">A nova versão substitui o contrato gravado anteriormente com os valores atuais da proposta.</p>}
            <Campo rotulo="Endereço completo da contratante">
              <input className={campo} value={f.endereco} onChange={set('endereco')} placeholder="Rua, nº, bairro, cidade-UF, CEP" />
            </Campo>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Representante legal">
                <input className={campo} value={f.representante} onChange={set('representante')} />
              </Campo>
              <Campo rotulo="CPF do representante">
                <input className={campo} value={f.cpfRepresentante} onChange={set('cpfRepresentante')} inputMode="numeric" placeholder="000.000.000-00" />
              </Campo>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo="Prazo (meses)">
                <input className={campo} type="number" min={1} value={f.prazoMeses} onChange={set('prazoMeses')} />
              </Campo>
              <Campo rotulo="Vencimento (dia)">
                <input className={campo} type="number" min={1} max={28} value={f.diaVencimento} onChange={set('diaVencimento')} />
              </Campo>
              <Campo rotulo="Início">
                <input className={campo} type="date" value={f.inicio} onChange={set('inicio')} />
              </Campo>
            </div>
            <Campo rotulo="CNPJ da Delta7 (fica salvo neste navegador)">
              <input className={campo} value={f.cnpjContratada} onChange={set('cnpjContratada')} inputMode="numeric" placeholder="00.000.000/0000-00" />
            </Campo>
            <button type="submit" disabled={ocupado} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-white hover:bg-d7-orange-d disabled:opacity-60">
              {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSignature className="h-4 w-4" />} Gerar e baixar contrato
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

const Campo = ({ rotulo, children }: { rotulo: string; children: React.ReactNode }) => (
  <label className="block space-y-1 text-sm font-medium text-foreground">
    <span>{rotulo}</span>
    {children}
  </label>
);
