import { useEffect, useMemo, useState } from 'react'
import {
  Archive, ChevronDown, Copy, FileCode2, Folder, FolderPlus,
  Home, Menu, Plus, Search, Settings, Star, Trash2, X
} from 'lucide-react'
import './App.css'

const starterPastes = [
  {
    id: 1,
    title: 'React useFetch Hook',
    language: 'JavaScript',
    updated: '2 hours ago',
    favorite: true,
    content: `import { useEffect, useState } from 'react';\n\nexport function useFetch(url) {\n  const [data, setData] = useState(null);\n  const [loading, setLoading] = useState(true);\n  const [error, setError] = useState(null);\n\n  useEffect(() => {\n    fetch(url)\n      .then(res => res.json())\n      .then(setData)\n      .catch(setError)\n      .finally(() => setLoading(false));\n  }, [url]);\n\n  return { data, loading, error };\n}`,
  },
  {
    id: 2,
    title: 'API Response Types',
    language: 'TypeScript',
    updated: 'Yesterday',
    favorite: false,
    content: `type ApiResponse<T> = {\n  data: T;\n  status: number;\n  message: string;\n};\n\ninterface User {\n  id: string;\n  name: string;\n  email: string;\n}`,
  },
  {
    id: 3,
    title: 'Database Connection',
    language: 'Python',
    updated: '3 days ago',
    favorite: false,
    content: `import psycopg2\n\nconn = psycopg2.connect(\n    host="localhost",\n    database="mydb",\n    user="postgres",\n    password="password"\n)`,
  },
]

function App() {
  const [pastes, setPastes] = useState(() => {
    const saved = localStorage.getItem('paste-items')
    return saved ? JSON.parse(saved) : starterPastes
  })
  const [activeView, setActiveView] = useState('All Pastes')
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [editor, setEditor] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  useEffect(() => localStorage.setItem('paste-items', JSON.stringify(pastes)), [pastes])

  const visiblePastes = useMemo(() => {
    const term = search.toLowerCase()
    return pastes.filter(paste => {
      const matchesSearch = `${paste.title} ${paste.language} ${paste.content}`.toLowerCase().includes(term)
      if (activeView === 'Favorites') return matchesSearch && paste.favorite
      if (activeView === 'Recently Deleted') return false
      return matchesSearch
    })
  }, [pastes, search, activeView])

  const openNew = () => setEditor({ id: null, title: '', language: 'JavaScript', content: '' })
  const savePaste = () => {
    if (!editor.title.trim() && !editor.content.trim()) return
    const paste = {
      ...editor,
      id: editor.id ?? Date.now(),
      title: editor.title.trim() || 'Untitled paste',
      updated: 'Just now',
    }
    setPastes(items => editor.id ? items.map(item => item.id === editor.id ? paste : item) : [paste, ...items])
    setEditor(null)
  }
  const copyPaste = async paste => {
    await navigator.clipboard.writeText(paste.content)
    setCopiedId(paste.id)
    setTimeout(() => setCopiedId(null), 1600)
  }
  const deletePaste = id => setPastes(items => items.filter(item => item.id !== id))
  const toggleFavorite = id => setPastes(items => items.map(item => item.id === id ? { ...item, favorite: !item.favorite } : item))

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">P</div><span>PASTE</span></div>
        <button className="new-button" onClick={openNew}><Plus size={18} /> New Paste</button>

        <nav>
          <button className={activeView === 'All Pastes' ? 'nav-active' : ''} onClick={() => setActiveView('All Pastes')}><Home size={18} /> All Pastes <span>{pastes.length}</span></button>
          <button className={activeView === 'Favorites' ? 'nav-active' : ''} onClick={() => setActiveView('Favorites')}><Star size={18} /> Favorites <span>{pastes.filter(p => p.favorite).length}</span></button>
          <button className={activeView === 'Recently Deleted' ? 'nav-active' : ''} onClick={() => setActiveView('Recently Deleted')}><Trash2 size={18} /> Recently Deleted</button>
        </nav>

        <div className="nav-label"><span>FOLDERS</span><FolderPlus size={16} /></div>
        <nav>
          <button><Folder size={18} /> Personal <ChevronDown size={15} /></button>
          <button><Folder size={18} /> Work <ChevronDown size={15} /></button>
        </nav>
        <button className="settings"><Settings size={18} /> Settings</button>
      </aside>

      {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)} />}

      <main>
        <header>
          <button className="menu-button" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
          <div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pastes..." /></div>
          <button className="header-add" onClick={openNew}><Plus size={18} /> <span>Add Paste</span></button>
        </header>

        <div className="content">
          <div className="title-row">
            <div><p className="eyebrow">My paste workspace</p><h1>{activeView}</h1></div>
            <button className="sort-button">Last modified <ChevronDown size={16} /></button>
          </div>

          {visiblePastes.length ? (
            <div className="paste-grid">
              {visiblePastes.map(paste => (
                <article className="paste-card" key={paste.id} onClick={() => setEditor(paste)}>
                  <div className="card-top">
                    <div className="file-icon"><FileCode2 size={20} /></div>
                    <button className="favorite-button" onClick={e => { e.stopPropagation(); toggleFavorite(paste.id) }} aria-label="Favorite">
                      <Star size={17} fill={paste.favorite ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <h2>{paste.title}</h2>
                  <p className="meta"><span className={`language-dot ${paste.language.toLowerCase()}`}></span>{paste.language}<span>•</span>{paste.updated}</p>
                  <pre>{paste.content}</pre>
                  <div className="card-actions">
                    <button onClick={e => { e.stopPropagation(); copyPaste(paste) }}><Copy size={15} /> {copiedId === paste.id ? 'Copied' : 'Copy'}</button>
                    <button onClick={e => { e.stopPropagation(); deletePaste(paste.id) }}><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty"><Archive size={34} /><h2>Nothing here yet</h2><p>Create a new paste or try another search.</p></div>
          )}
        </div>
      </main>

      {editor && (
        <div className="modal-backdrop" onClick={() => setEditor(null)}>
          <div className="editor-modal" onClick={e => e.stopPropagation()}>
            <div className="editor-header"><h2>{editor.id ? 'Edit paste' : 'New paste'}</h2><button onClick={() => setEditor(null)}><X size={20} /></button></div>
            <input className="title-input" value={editor.title} onChange={e => setEditor({ ...editor, title: e.target.value })} placeholder="Paste title" autoFocus />
            <select value={editor.language} onChange={e => setEditor({ ...editor, language: e.target.value })}>
              <option>JavaScript</option><option>TypeScript</option><option>Python</option><option>HTML</option><option>CSS</option><option>Plain Text</option>
            </select>
            <textarea value={editor.content} onChange={e => setEditor({ ...editor, content: e.target.value })} placeholder="Paste or write your code..." />
            <div className="editor-footer"><button className="cancel-button" onClick={() => setEditor(null)}>Cancel</button><button className="save-button" onClick={savePaste}>Save paste</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
