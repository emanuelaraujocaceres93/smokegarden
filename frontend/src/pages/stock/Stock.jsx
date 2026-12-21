import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import PageHeader from '../../components/ui/PageHeader'

export default function Stock() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showModalCategories, setShowModalCategories] = useState(false)
  const [editing, setEditing] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categorias, setCategorias] = useState([])
  const [form, setForm] = useState({ nome: '', valor: '', quantidade: 0, categoria_id: '' })

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from('estoque').select('*').order('nome')
    if (error) toast.error('Erro ao carregar estoque')
    else setItems(data || [])
    setLoading(false)
  }, [])

  const fetchCategorias = useCallback(async () => {
    const { data } = await supabase.from('categorias').select('*').order('nome')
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
    toast.success('Salvo!')
  }

  return (
    <div className="p-4">
      <PageHeader title="Estoque" actions={
        <>
          <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({nome:'', valor:'', quantidade:0, categoria_id:''}); setShowModal(true); }}>+ Novo item</button>
          <button className="btn btn-outline" onClick={() => setShowModalCategories(true)}>📁 Categorias</button>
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

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ background: '#222', padding: 20, borderRadius: 8, minWidth: '300px' }}>
            <h2>{editing ? 'Editar item' : 'Novo item'}</h2>
            <form onSubmit={handleSubmit}>
              <input className="form-input" placeholder="Nome" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} required />
              <input className="form-input" placeholder="Valor" type="number" value={form.valor} onChange={e => setForm({...form, valor: e.target.value})} />
              <input className="form-input" placeholder="Quantidade" type="number" value={form.quantidade} onChange={e => setForm({...form, quantidade: e.target.value})} />
              <select className="form-select" value={form.categoria_id || ''} onChange={e => setForm({...form, categoria_id: e.target.value})}>
                <option value="">Sem categoria</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <div style={{ marginTop: 20 }}>
                <button type="submit" className="btn btn-primary">Salvar</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Fechar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showModalCategories && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ background: '#222', padding: 20, borderRadius: 8, minWidth: '300px' }}>
            <h2>Gerenciar Categorias</h2>
            {categorias.map(cat => <div key={cat.id}>{cat.nome}</div>)}
            <button className="btn btn-secondary" onClick={() => setShowModalCategories(false)}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  )
}


