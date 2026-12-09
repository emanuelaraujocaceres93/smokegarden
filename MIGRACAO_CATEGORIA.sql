-- Migração: Adicionar coluna categoria na tabela estoque
-- Execute este script no SQL Editor do Supabase Dashboard (https://app.supabase.com)

-- 1. Adicionar a coluna categoria na tabela estoque
ALTER TABLE estoque 
ADD COLUMN IF NOT EXISTS categoria TEXT DEFAULT 'Sem categoria';

-- 2. Criar índice para melhorar performance de filtros por categoria
CREATE INDEX IF NOT EXISTS idx_estoque_categoria ON estoque(categoria);

-- 3. Comentário documentando a coluna
COMMENT ON COLUMN estoque.categoria IS 'Categoria do produto/serviço para filtro no catálogo público';

-- 4. Exemplo: Atualizar produtos existentes com categorias sugeridas (opcional)
-- Você pode editar ou remover estas linhas conforme necessário
/*
UPDATE estoque SET categoria = 'Peças de Compressor' WHERE nome ILIKE '%compressor%';
UPDATE estoque SET categoria = 'Peças de Motosserra' WHERE nome ILIKE '%motosserra%';
UPDATE estoque SET categoria = 'Peças de Roçadeira' WHERE nome ILIKE '%roçadeira%';
UPDATE estoque SET categoria = 'Velas' WHERE nome ILIKE '%vela%';
UPDATE estoque SET categoria = 'Filtros' WHERE nome ILIKE '%filtro%';
UPDATE estoque SET categoria = 'Serviços' WHERE tipo = 'servico';
*/

-- 5. Verificar se a coluna foi adicionada com sucesso
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'estoque' 
ORDER BY ordinal_position;
