-- =============================================
-- Índice para tabela estoque - busca por categoria
-- Melhora performance ao filtrar categorias no frontend
-- =============================================

CREATE INDEX IF NOT EXISTS idx_estoque_categoria ON public.estoque(categoria);

-- Comentário: Este índice acelera dramatically as queries que filtram
-- produtos por categoria no catálogo público (PublicMenu.jsx)
-- Execute no painel SQL do Supabase ou via migration
