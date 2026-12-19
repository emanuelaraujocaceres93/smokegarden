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

  const adicionarCategoria = async () => {
    if (!categoriaDigitada.trim()) return toast.error('Digite o nome')
    await supabase.from('categorias').insert([{ nome: categoriaDigitada.trim() }])
    setCategoriaDigitada('')
    fetchCategorias()
  }

  const excluirCategoria = async (id) => {
    await supabase.from('categorias').delete().eq('id', id)
    fetchCategorias()
  }

  return (
    <div className="p-4">
      <PageHeader title="Estoque" actions={
        <>
          <button onClick={() => setShowModal(true)}>+ Novo item</button>
          <button onClick={() => setShowModalCategories(true)}>?? Categorias</button>
        </>
      } />
      
      <input className="form-input" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar..." />

      <table className="table">
        <thead><tr><th>Nome</th><th>Estoque</th></tr></thead>
        <tbody>
          {items.filter(i => i.nome.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
            <tr key={item.id}><td>{item.nome}</td><td>{item.quantidade}</td></tr>
          ))}
        </tbody>
      </table>

      {showModalCategories && (
        <div className="modal-backdrop" style={{position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center'}}>
          <div className="modal-panel" style={{background: '#222', padding: 20, borderRadius: 8, width: 400}}>
            <h2>Categorias</h2>
            <button onClick={() => setShowModalCategories(false)}>Fechar</button>
            <div className="modal-body">
              {categorias.map(cat => (
                <div key={cat.id} style={{display:'flex', justifyContent:'space-between', padding: 5}}>
                  {cat.nome}
                  <button onClick={() => excluirCategoria(cat.id)}>Excluir</button>
                </div>
              ))}
              <div style={{marginTop: 20}}>
                <input value={categoriaDigitada} onChange={e => setCategoriaDigitada(e.target.value)} placeholder="Nova categoria" />
                <button onClick={adicionarCategoria}>Adicionar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
