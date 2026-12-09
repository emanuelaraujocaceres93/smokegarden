import React, { useEffect, useMemo, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import PageHeader from '../../components/ui/PageHeader'

const CATEGORIAS_PREDEFINIDAS = [
  'Sem categoria',
  'Peças de Compressor',
  'Peças de Motosserra',
  'Peças de Roçadeira',
  'Velas',
  'Filtros',
  'Correias',
  'Rolamentos',
  'Carburador',
  'Embreagem',
  'Elétrica',
  'Solda',
  'Juntas e Vedantes',
  'Lubrificantes',
  'Acessórios',
  'Serviços',
  'Outros'
]

const emptyForm = {
  tipo: 'produto',
  nome: '',
  descricao: '',
  categoria: 'Sem categoria',
  valor: '',
  quantidade: 0,
  estoque_minimo: 5,
  unidade_medida: 'un',
  imagem_url: '',
  ativo: true
}

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)

export default function Stock() {
  const fileInputRef = useRef(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('todos')
  const [form, setForm] = useState(emptyForm)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetchItems()
  }, [])

  async function fetchItems() {
    setLoading(true)
    const { data, error } = await supabase.from('estoque').select('*').order('nome')
    if (error) {
      toast.error('Erro ao carregar estoque')
    } else {
      setItems(data || [])
    }
    setLoading(false)
  }

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return items.filter((item) => {
      const matchesType = typeFilter === 'todos' || item.tipo === typeFilter
      const matchesTerm = !term || item.nome?.toLowerCase().includes(term) || item.descricao?.toLowerCase().includes(term)
      return matchesType && matchesTerm
    })
  }, [items, searchTerm, typeFilter])

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      tipo: item.tipo,
      nome: item.nome || '',
      descricao: item.descricao || '',
      categoria: item.categoria || 'Sem categoria',
      valor: item.valor ?? '',
      quantidade: item.quantidade ?? 0,
      estoque_minimo: item.estoque_minimo ?? 5,
      unidade_medida: item.unidade_medida || 'un',
      imagem_url: item.imagem_url || '',
      ativo: item.ativo !== false
    })
    setShowModal(true)
  }

  async function uploadImagem(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Selecione uma imagem válida (JPG, PNG, GIF)')
      return
    }

    setUploading(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `produto-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('produtos')
        .upload(fileName, file, { upsert: true })
      
      if (uploadError) throw uploadError
      
      const { data: publicUrlData } = supabase.storage
        .from('produtos')
        .getPublicUrl(fileName)
      
      setForm(prev => ({ ...prev, imagem_url: publicUrlData.publicUrl }))
      toast.success('Imagem enviada com sucesso!')
    } catch (error) {
      console.error('Erro:', error)
      toast.error(error.message || 'Erro ao enviar imagem')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.nome.trim()) return toast.error('Nome é obrigatório')

    const payload = {
      tipo: form.tipo,
      nome: form.nome.trim(),
      descricao: form.descricao.trim() || null,
      categoria: form.categoria || 'Sem categoria',
      valor: Number(form.valor) || 0,
      quantidade: Number(form.quantidade) || 0,
      estoque_minimo: Number(form.estoque_minimo) || 5,
      unidade_medida: form.unidade_medida || 'un',
      imagem_url: form.imagem_url || null,
      ativo: form.ativo,
      updated_at: new Date().toISOString()
    }

    let result
    if (editing) {
      result = await supabase.from('estoque').update(payload).eq('id', editing.id)
    } else {
      payload.created_at = new Date().toISOString()
      result = await supabase.from('estoque').insert([payload])
    }

    if (result.error) {
      toast.error(result.error.message)
      return
    }

    toast.success(editing ? 'Item atualizado!' : 'Item cadastrado!')
    setShowModal(false)
    fetchItems()
  }

  async function handleDelete(id) {
    if (!window.confirm('Excluir este item do estoque?')) return
    const { error } = await supabase.from('estoque').delete().eq('id', id)
    if (error) toast.error(error.message)
    else {
      toast.success('Item excluído!')
      fetchItems()
    }
  }

  // Verifica se o estoque está baixo
  const isLowStock = (item) => {
    if (item.tipo !== 'produto') return false
    return (item.quantidade || 0) <= (item.estoque_minimo || 5)
  }

  if (loading) return <div className="page-empty">Carregando estoque...</div>

  return (
    <div className="p-4 md:p-6">
      <PageHeader
        title="Estoque"
        description="Produtos e serviços em uma única base."
        actions={<button className="btn btn-primary btn-md" type="button" onClick={openCreate}>+ Novo item</button>}
      />

      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="actions-row">
          <input className="form-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar no estoque..." />
          <select className="form-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ maxWidth: 180 }}>
            <option value="todos">Todos</option>
            <option value="produto">Produtos</option>
            <option value="servico">Serviços</option>
          </select>
        </div>
      </div>

      <div className="panel table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Imagem</th>
              <th>Nome</th>
              <th>Tipo</th>
              <th>Valor</th>
              <th>Estoque</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item.id}>
                <td data-label="Imagem">
                  {item.imagem_url ? (
                    <img 
                      src={item.imagem_url} 
                      alt={item.nome} 
                      style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} 
                    />
                  ) : (
                    <div style={{ width: 40, height: 40, backgroundColor: '#333', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                      📦
                    </div>
                  )}
                </td>
                <td data-label="Nome">
                  <strong>{item.nome}</strong>
                  {item.descricao && <div className="text-muted" style={{ fontSize: 12, marginTop: 4 }}>{item.descricao}</div>}
                </td>
                <td data-label="Tipo">{item.tipo === 'produto' ? 'Produto' : 'Serviço'}</td>
                <td data-label="Valor" className="text-right">{formatCurrency(item.valor)}</td>
                <td data-label="Estoque">
                  {item.tipo === 'produto' ? (
                    <span style={{ 
                      color: isLowStock(item) ? '#fbbf24' : '#4ade80',
                      fontWeight: isLowStock(item) ? 'bold' : 'normal'
                    }}>
                      {item.quantidade || 0} {item.unidade_medida || 'un'}
                      {isLowStock(item) && <span style={{ fontSize: 11, marginLeft: 5 }}>⚠️</span>}
                    </span>
                  ) : (
                    <span style={{ color: '#666' }}>—</span>
                  )}
                 </td>
                <td data-label="Status">
                  <span className={`badge ${item.ativo ? 'badge-success' : 'badge-danger'}`}>
                    {item.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                 </td>
                <td data-label="Ações" className="actions-cell">
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => openEdit(item)}>✏️ Editar</button>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => handleDelete(item.id)}>🗑️ Excluir</button>
                 </td>
               </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan="7" className="page-empty">Nenhum item encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: 600, maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h2 className="modal-title">{editing ? 'Editar item' : 'Novo item'}</h2>
              <button className="modal-close" type="button" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Tipo</label>
                <select className="form-select" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                  <option value="produto">Produto</option>
                  <option value="servico">Serviço</option>
                </select>
              </div>

              <div className="form-group">
                <label>Nome *</label>
                <input className="form-input" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
              </div>

              <div className="form-group">
                <label>Descrição</label>
                <textarea className="form-textarea" rows="3" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Categoria</label>
                <select className="form-select" value={form.categoria || 'Sem categoria'} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
                  {CATEGORIAS_PREDEFINIDAS.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <small style={{ color: '#666', display: 'block', marginTop: '4px', fontSize: '12px' }}>
                  Esta categoria será usada para filtrar produtos no site público
                </small>
              </div>

              <div className="form-group">
                <label>Valor *</label>
                <input className="form-input" type="number" step="0.01" min="0" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} required />
              </div>

              {form.tipo === 'produto' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="form-group">
                      <label>Quantidade em estoque</label>
                      <input 
                        className="form-input" 
                        type="number" 
                        step="1" 
                        min="0" 
                        value={form.quantidade} 
                        onChange={(e) => setForm({ ...form, quantidade: parseInt(e.target.value) || 0 })} 
                      />
                    </div>
                    <div className="form-group">
                      <label>Estoque mínimo (alerta)</label>
                      <input 
                        className="form-input" 
                        type="number" 
                        step="1" 
                        min="0" 
                        value={form.estoque_minimo} 
                        onChange={(e) => setForm({ ...form, estoque_minimo: parseInt(e.target.value) || 0 })} 
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Unidade de medida</label>
                    <select className="form-select" value={form.unidade_medida} onChange={(e) => setForm({ ...form, unidade_medida: e.target.value })}>
                      <option value="un">Unidade (un)</option>
                      <option value="kg">Quilograma (kg)</option>
                      <option value="g">Grama (g)</option>
                      <option value="L">Litro (L)</option>
                      <option value="ml">Mililitro (ml)</option>
                      <option value="cx">Caixa (cx)</option>
                      <option value="pc">Pç</option>
                    </select>
                  </div>
                </>
              )}
              
              <div className="form-group">
                <label>Imagem do Produto</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? 'Enviando...' : '📸 Escolher imagem'}
                  </button>
                  {form.imagem_url && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setForm({ ...form, imagem_url: '' })}
                    >
                      Remover
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => uploadImagem(e.target.files?.[0])}
                />
                {form.imagem_url && (
                  <div style={{ marginTop: '8px' }}>
                    <img 
                      src={form.imagem_url} 
                      alt="Preview" 
                      style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', objectFit: 'contain' }} 
                    />
                  </div>
                )}
                <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
                  A imagem será exibida no catálogo público
                </small>
              </div>

              <label className="actions-row" style={{ alignItems: 'center', marginBottom: 20 }}>
                <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} />
                Ativo no cardápio público
              </label>

              <div className="modal-footer" style={{ padding: 0, borderTop: 0, marginTop: 20 }}>
                <button className="btn btn-secondary btn-md" type="button" onClick={() => setShowModal(false)}>Cancelar</button>
                <button className="btn btn-primary btn-md" type="submit" disabled={uploading}>
                  {uploading ? 'Aguarde...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}