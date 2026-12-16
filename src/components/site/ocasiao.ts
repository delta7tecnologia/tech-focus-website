// Data comemorativa em vigor (ou null): junta o calendário configurado no painel de Temas com a data de hoje.
import { useMemo } from 'react';
import { useTemaDatas } from '@/conteudo/ConteudoProvider';
import { AMBIENTES, ajusteDe, datasPadrao, ocasiaoAtiva, type Ambiente, type AjusteOcasiao, type OcasiaoDef } from '@/lib/temaPersonalizado';

export interface OcasiaoEmVigor { def: OcasiaoDef; ajuste: AjusteOcasiao; ambiente: Ambiente }

export function useOcasiaoAtiva(): OcasiaoEmVigor | null {
  const datas = useTemaDatas();
  const hoje = new Date().toDateString();
  return useMemo(() => {
    const def = ocasiaoAtiva(datas, new Date());
    if (!def) return null;
    return { def, ajuste: ajusteDe(datas ?? datasPadrao(), def.id), ambiente: AMBIENTES[def.id] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datas, hoje]);
}
