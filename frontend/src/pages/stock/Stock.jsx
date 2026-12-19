import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import PageHeader from '../../components/ui/PageHeader'

export default function Stock() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('todos')
  const [categorias, setCategorias] = useState([])
  const [showModalCategories, setShowModalCategories] = useState(false)
  const [categoriaDigitada, setCategoriaDigitada] = useState('')

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from('estoque').select('*').order('nome')
    if (error) toast.error('Erro ao carregar estoque')
    else setItems(data || [])
    setLoading(false)
  }, [])

  const fetchCategorias = useCallback(async () => {
    const { data } = await supabase.from('estoque').select('categoria').not('categoria', 'is', null)
    const cats = new Set((data || []).map(i => i.categoria).filter(Boolean))
    setCategorias(Array.from(cats).sort())
  }, [])

  useEffect(() => {
    fetchItems()
    fetchCategorias()
  }, [fetchItems, fetchCategorias])

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesType = typeFilter === 'todos' || item.tipo === typeFilter
      const matchesTerm = !searchTerm || item.nome.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesType && matchesTerm
    })
  }, [items, searchTerm, typeFilter])

  return (
    <div className="p-4">
      <PageHeader title="Estoque" actions={
        <>
          <button onClick={() => setShowModal(true)}>+ Novo item</button>
          <button onClick={() => setShowModalCategories(true)}>ðŸ“ Categorias</button>
        </>
      } />
      
      <input className="form-input" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar..." />

      <table className="table">
        <thead>
          <tr><th>Nome</th><th>Estoque</th><th>AÃ§Ãµes</th></tr>
        </thead>
        <tbody>
          {filteredItems.map(item => (
            <tr key={item.id}>
              <td>{item.nome}</td>
              <td>{item.quantidade}</td>
              <td>
                <button onClick={() => { setEditing(item); setShowModal(true); }}>Editar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>{editing ? 'Editar' : 'Novo'}</h2>
            <button onClick={() => setShowModal(false)}>Fechar</button>
            {/* O formulÃ¡rio completo pode ser adicionado aqui conforme necessÃ¡rio */}
          </div>
        </div>
      )}

      {showModalCategories && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Categorias</h2>
            <button onClick={() => setShowModalCategories(false)}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  )
}
