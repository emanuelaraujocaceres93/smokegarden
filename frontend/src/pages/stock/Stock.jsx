import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import PageHeader from '../../components/ui/PageHeader'

export default function Stock() {
  const [items, setItems] = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showModalCategories, setShowModalCategories] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ nome: '', valor: '', quantidade: 0, categoria_id: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [categoriaDigitada, setCategoriaDigitada] = useState('')

  const fetchItems = useCallback(async () => {
    const { data } = await supabase.from('estoque').select('*').order('nome')
    setItems(data || [])
    setLoading(false)
  }, [])

  const fetchCategorias = useCallback(async () => {
    const { data } = await supabase.from('categorias').select('*').order('ordem')
    setCategorias(data || [])
  }, [])

  useEffect(() => {
    fetchItems()
    fetchCategorias()
  }, [fetchItems, fetchCategorias])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { 
        nome: form.nome, 
        valor: Number(form.valor), 
        quantidade: Number(form.quantidade), 
        categoria_id: form.categoria_id || null 
    }
    
    if (editing) await supabase.from('estoque').update(payload).eq('id', editing.id)
    else await supabase.from('estoque').insert([payload])
    
    setShowModal(false)
    fetchItems()
    toast.success('Salvo com sucesso!')
  }

  return (
    <div className="p-4">
      <PageHeader title="Estoque" actions={
        <>
          <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({nome:'', valor:'', quantidade:0, categoria_id:''}); setShowModal(true); }}>+ Novo item</button>
          <button className="btn btn-outline" onClick={() => setShowModalCategories(true)}>?? Categorias</button>
        </>
      } />
      
      <input className="form-input" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar..." />
      <table className="table">
        <thead><tr><th>Nome</th><th>Estoque</th><th>Ações</th></tr></thead>
        <tbody>
          {items.filter(i => i.nome.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
            <tr key={item.id}>
              <td>{item.nome}</td>
              <td>{item.quantidade}</td>
              <td><button onClick={() => { setEditing(item); setForm(item); setShowModal(true); }}>Editar</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal de Produto */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{background: '#222', padding: 20, borderRadius: 8}}>
            <h2>{editing ? 'Editar' : 'Novo'}</h2>
            <form onSubmit={handleSubmit}>
              <input placeholder="Nome" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} />
              <input placeholder="Valor" type="number" value={form.valor} onChange={e => setForm({...form, valor: e.target.value})} />
              <input placeholder="Quantidade" type="number" value={form.quantidade} onChange={e => setForm({...form, quantidade: e.target.value})} />
              <select value={form.categoria_id || ''} onChange={e => setForm({...form, categoria_id: e.target.value})}>
                <option value="">Sem categoria</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <button type="submit">Salvar</button>
              <button type="button" onClick={() => setShowModal(false)}>Cancelar</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Categorias */}
      {showModalCategories && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{background: '#222', padding: 20, borderRadius: 8}}>
            <h2>Gerenciar Categorias</h2>
            <div className="modal-body">
              {categorias.map(cat => <div key={cat.id}>{cat.nome}</div>)}
              <input value={categoriaDigitada} onChange={e => setCategoriaDigitada(e.target.value)} />
              <button onClick={async () => { await supabase.from('categorias').insert({nome: categoriaDigitada}); fetchCategorias(); }}>Adicionar</button>
              <button onClick={() => setShowModalCategories(false)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
