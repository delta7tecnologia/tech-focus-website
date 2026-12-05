import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { consultarCnpj, type EmpresaCnpj } from '@/lib/cnpjLookup';
import { isValidCnpj, onlyDigits } from '@/lib/validators/document';

type Props = Omit<ComponentProps<typeof Input>, 'value'> & {
  value: string;
  onEmpresa: (empresa: EmpresaCnpj) => void;
};

/** Only user-entered documents trigger a lookup; opening saved documents never changes them. */
export default function CnpjInput({ value, onChange, onEmpresa, disabled, className, ...props }: Props) {
  const [tentativa, setTentativa] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const solicitado = useRef<string | null>(null);
  const aplicar = useRef(onEmpresa);
  aplicar.current = onEmpresa;
  const digitos = onlyDigits(value);

  useEffect(() => {
    setBuscando(false);
    setMensagem('');
    if (disabled || solicitado.current !== digitos) return;
    if (digitos.length !== 14) return;
    if (!isValidCnpj(digitos)) { setMensagem('CNPJ inválido. Confira os dígitos.'); return; }
    const controller = new AbortController();
    let ativo = true;
    const timer = setTimeout(async () => {
      setBuscando(true);
      const limite = setTimeout(() => controller.abort(), 12000);
      try {
        const empresa = await consultarCnpj(digitos, controller.signal);
        if (!ativo) return;
        aplicar.current(empresa);
        setMensagem('Dados da empresa preenchidos.');
      } catch (error) {
        if (ativo) setMensagem(controller.signal.aborted ? 'Consulta demorou demais. Tente novamente ou preencha manualmente.' : error instanceof Error ? error.message : 'Consulta indisponível. Preencha manualmente.');
      } finally {
        clearTimeout(limite);
        if (ativo) setBuscando(false);
      }
    }, 500);
    return () => { ativo = false; clearTimeout(timer); controller.abort(); };
  }, [digitos, disabled, tentativa]);

  return <div className="min-w-0">
    <div className="flex items-center gap-2">
      <Input {...props} className={className} value={value} disabled={disabled} aria-label={props['aria-label'] || 'CNPJ / CPF'} onChange={(event) => {
        solicitado.current = onlyDigits(event.target.value);
        onChange?.(event);
      }} />
      <Button type="button" size="icon" variant="outline" className="shrink-0" disabled={disabled || buscando || !isValidCnpj(value)} aria-label="Consultar CNPJ" title="Consultar CNPJ" onClick={() => { solicitado.current = digitos; setTentativa((n) => n + 1); }}>
        {buscando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
      </Button>
    </div>
    <p role="status" aria-live="polite" className="mt-1 text-xs text-muted-foreground">{buscando ? 'Consultando CNPJ…' : mensagem}</p>
  </div>;
}