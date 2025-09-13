import React, { useState } from 'react'
import { useLocalStorageList } from '../hooks/useLocalStorageList'

type Setter<T> = React.Dispatch<React.SetStateAction<T>>

interface Props {
  // When provided, the component will mutate the parent state.
  // Otherwise it falls back to its own localStorage-managed state.
  members?: string[]
  setMembers?: Setter<string[]>
  categories?: string[]
  setCategories?: Setter<string[]>
}

export default function ManageLists(props: Props) {
  // Fallback to internal localStorage lists if parent state isn't provided.
  const [membersLS, setMembersLS] = useLocalStorageList('membersList', ['Michel', 'Sarah', 'David', 'Awa', 'Inconnu'])
  const [categoriesLS, setCategoriesLS] = useLocalStorageList('categoriesList', ['Travail', 'Maison', 'École', 'Autre'])

  const members = props.members ?? membersLS
  const setMembers = props.setMembers ?? setMembersLS
  const categories = props.categories ?? categoriesLS
  const setCategories = props.setCategories ?? setCategoriesLS

  const [newMember, setNewMember] = useState('')
  const [newCategory, setNewCategory] = useState('')

  const addMember = () => {
    const m = newMember.trim()
    if (m && !members.includes(m)) {
      setMembers([...members, m])
      setNewMember('')
    }
  }

  const removeMember = (m: string) => {
    setMembers(members.filter((x) => x !== m))
  }

  const addCategory = () => {
    const c = newCategory.trim()
    if (c && !categories.includes(c)) {
      setCategories([...categories, c])
      setNewCategory('')
    }
  }

  const removeCategory = (c: string) => {
    setCategories(categories.filter((x) => x !== c))
  }

  return (
    <div className="mb-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
      <h2 className="font-bold mb-2">Gérer les membres et catégories</h2>
      <div className="flex gap-8 flex-wrap">
        <div>
          <h3 className="font-semibold mb-1">Membres</h3>
          <ul className="mb-2">
            {members.map((m) => (
              <li key={m} className="flex items-center gap-2">
                {m}
                <button onClick={() => removeMember(m)} className="text-red-500">🗑️</button>
              </li>
            ))}
          </ul>
          <input value={newMember} onChange={e => setNewMember(e.target.value)} placeholder="Ajouter membre" className="px-2 py-1 rounded border mr-2" />
          <button onClick={addMember} className="px-2 py-1 bg-blue-600 text-white rounded">Ajouter</button>
        </div>
        <div>
          <h3 className="font-semibold mb-1">Catégories</h3>
          <ul className="mb-2">
            {categories.map((c) => (
              <li key={c} className="flex items-center gap-2">
                {c}
                <button onClick={() => removeCategory(c)} className="text-red-500">🗑️</button>
              </li>
            ))}
          </ul>
          <input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="Ajouter une catégorie" className="px-2 py-1 rounded border mr-2" />
          <button onClick={addCategory} className="px-2 py-1 bg-blue-600 text-white rounded">Ajouter</button>
        </div>
      </div>
    </div>
  )
}
