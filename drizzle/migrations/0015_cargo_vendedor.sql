-- Cargo "vendedor": vende os serviços do orçamento, então por padrão só acessa propostas e pedidos do site.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_cargo_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_cargo_check CHECK (cargo IN ('senior', 'estagiario', 'auxiliar', 'vendedor'));

ALTER TABLE public.cargo_permissoes DROP CONSTRAINT IF EXISTS cargo_permissoes_cargo_check;
ALTER TABLE public.cargo_permissoes ADD CONSTRAINT cargo_permissoes_cargo_check CHECK (cargo IN ('senior', 'estagiario', 'auxiliar', 'vendedor'));

INSERT INTO public.cargo_permissoes (cargo, permissao, permitido)
SELECT 'vendedor', p.permissao, p.permissao IN ('propostas.ver', 'propostas.criar')
FROM (VALUES
  ('arquivos.ver'), ('arquivos.enviar'), ('arquivos.excluir'),
  ('patrimonio.ver'), ('patrimonio.editar'), ('patrimonio.excluir'),
  ('laudos.ver'), ('laudos.criar'), ('laudos.editar_emitidos'), ('laudos.excluir'),
  ('propostas.ver'), ('propostas.criar'), ('propostas.excluir'), ('propostas.valores')
) AS p(permissao)
ON CONFLICT (cargo, permissao) DO NOTHING;
