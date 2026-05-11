import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'

const TABS = ['domains', 'projects', 'notes']
const STATUS_CYCLE = { pending: 'wip', wip: 'done', done: 'pending' }
const STATUS_LABEL = { pending: '◌ Pending', wip: '⟳ WIP', done: '✓ Done' }
const STATUS_CLASS = { pending: 'b-pend', wip: 'b-wip', done: 'b-done' }
const TYPE_LABEL = { domain: 'Domain', hosting: 'Hosting', both: 'Domain+Hosting' }

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('domains')
  const [loading, setLoading] = useState(true)
  const [domains, setDomains] = useState([])
  const [projects, setProjects] = useState([])
  const [notes, setNotes] = useState([])

  // Domain form
  const [dName, setDName] = useState('')
  const [dProvider, setDProvider] = useState('')
  const [dType, setDType] = useState('domain')
  const [dExpiry, setDExpiry] = useState('')
  const [dNote, setDNote] = useState('')

  // Project form
  const [pTitle, setPTitle] = useState('')
  const [pStatus, setPStatus] = useState('pending')
  const [pDate, setPDate] = useState('')
  const [pDesc, setPDesc] = useState('')

  // Note form
  const [nTitle, setNTitle] = useState('')
  const [nBody, setNBody] = useState('')

  const fetchAll = useCallback(async (uid) => {
    const [{ data: d }, { data: p }, { data: n }] = await Promise.all([
      supabase.from('domains').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
      supabase.from('projects').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
      supabase.from('notes').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
    ])
    setDomains(d || [])
    setProjects(p || [])
    setNotes(n || [])
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.replace('/'); return }
      setUser(session.user)
      fetchAll(session.user.id).then(() => setLoading(false))
    })
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    router.replace('/')
  }

  // Domains
  const addDomain = async (e) => {
    e.preventDefault()
    if (!dName.trim()) return
    const { data, error } = await supabase.from('domains').insert({
      user_id: user.id, name: dName.trim(), provider: dProvider || 'Unknown',
      type: dType, expiry: dExpiry || null, note: dNote.trim()
    }).select()
    if (!error) { setDomains([data[0], ...domains]); setDName(''); setDProvider(''); setDType('domain'); setDExpiry(''); setDNote('') }
  }
  const delDomain = async (id) => {
    await supabase.from('domains').delete().eq('id', id)
    setDomains(domains.filter(d => d.id !== id))
  }

  // Projects
  const addProject = async (e) => {
    e.preventDefault()
    if (!pTitle.trim()) return
    const { data, error } = await supabase.from('projects').insert({
      user_id: user.id, title: pTitle.trim(), status: pStatus,
      date: pDate || null, description: pDesc.trim()
    }).select()
    if (!error) { setProjects([data[0], ...projects]); setPTitle(''); setPStatus('pending'); setPDate(''); setPDesc('') }
  }
  const cycleStatus = async (proj) => {
    const newStatus = STATUS_CYCLE[proj.status]
    await supabase.from('projects').update({ status: newStatus }).eq('id', proj.id)
    setProjects(projects.map(p => p.id === proj.id ? { ...p, status: newStatus } : p))
  }
  const delProject = async (id) => {
    await supabase.from('projects').delete().eq('id', id)
    setProjects(projects.filter(p => p.id !== id))
  }

  // Notes
  const addNote = async (e) => {
    e.preventDefault()
    if (!nTitle.trim() && !nBody.trim()) return
    const { data, error } = await supabase.from('notes').insert({
      user_id: user.id, title: nTitle.trim() || 'Untitled', body: nBody.trim()
    }).select()
    if (!error) { setNotes([data[0], ...notes]); setNTitle(''); setNBody('') }
  }
  const delNote = async (id) => {
    await supabase.from('notes').delete().eq('id', id)
    setNotes(notes.filter(n => n.id !== id))
  }

  const done = projects.filter(p => p.status === 'done').length
  const wip = projects.filter(p => p.status === 'wip').length
  const pend = projects.filter(p => p.status === 'pending').length

  const sortedProjects = [...projects].sort((a, b) => {
    const order = { pending: 0, wip: 1, done: 2 }
    return order[a.status] - order[b.status]
  })

  if (loading) return <div className="splash"><div className="spinner"></div></div>

  return (
    <div className="dash-wrap">
      <header className="header">
        <span className="hbrand">📋 WorkDesk</span>
        <div className="hright">
          <div className="avatar">{user?.email?.[0]?.toUpperCase()}</div>
          <span className="uname">{user?.email}</span>
          <button className="btn-sm" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'domains' ? '🌐 Domains' : t === 'projects' ? '📋 Projects' : '📝 Notes'}
          </button>
        ))}
      </div>

      {/* DOMAINS */}
      {tab === 'domains' && (
        <div>
          <div className="fcard">
            <div className="flabel">Naya domain / hosting add karo</div>
            <form onSubmit={addDomain}>
              <div className="g2">
                <input value={dName} onChange={e => setDName(e.target.value)} placeholder="Domain naam (e.g. mysite.com)" />
                <select value={dProvider} onChange={e => setDProvider(e.target.value)}>
                  <option value="">Provider</option>
                  {['GoDaddy','Namecheap','Hostinger','BigRock','Google Domains','Cloudflare','Other'].map(p => <option key={p}>{p}</option>)}
                </select>
                <select value={dType} onChange={e => setDType(e.target.value)}>
                  <option value="domain">Domain only</option>
                  <option value="hosting">Hosting only</option>
                  <option value="both">Domain + Hosting</option>
                </select>
                <input type="date" value={dExpiry} onChange={e => setDExpiry(e.target.value)} title="Expiry date" />
                <input className="full" value={dNote} onChange={e => setDNote(e.target.value)} placeholder="Notes — login email, purpose, etc." />
              </div>
              <button type="submit" className="btn-add">+ Add karo</button>
            </form>
          </div>
          {!domains.length
            ? <div className="empty">🌐<br />Koi domain nahi abhi<br />Upar se add karo</div>
            : domains.map(d => (
              <div key={d.id} className="card">
                <div className="ch">
                  <div>
                    <span className="ct">{d.name}</span>
                    <span className="tag">{TYPE_LABEL[d.type] || d.type}</span>
                  </div>
                  <button className="btn-del" onClick={() => delDomain(d.id)}>🗑</button>
                </div>
                <div className="cs">
                  🏪 {d.provider}
                  {d.expiry && <> · 📅 Expiry: {new Date(d.expiry).toLocaleDateString('en-IN')}</>}
                </div>
                {d.note && <div className="cs" style={{ marginTop: 4, fontStyle: 'italic' }}>{d.note}</div>}
              </div>
            ))
          }
        </div>
      )}

      {/* PROJECTS */}
      {tab === 'projects' && (
        <div>
          <div className="stats">
            <div className="stat"><div className="sn">{pend}</div><div className="sl">Karna hai</div></div>
            <div className="stat"><div className="sn">{wip}</div><div className="sl">Chal raha</div></div>
            <div className="stat"><div className="sn">{done}</div><div className="sl">Ho gaya ✓</div></div>
            <div className="stat"><div className="sn">{projects.length}</div><div className="sl">Total</div></div>
          </div>
          <div className="fcard">
            <div className="flabel">Naya kaam add karo</div>
            <form onSubmit={addProject}>
              <div className="g2">
                <input className="full" value={pTitle} onChange={e => setPTitle(e.target.value)} placeholder="Project ya kaam ka naam" />
                <select value={pStatus} onChange={e => setPStatus(e.target.value)}>
                  <option value="pending">Pending (karna hai)</option>
                  <option value="wip">WIP (chal raha hai)</option>
                  <option value="done">Done (ho gaya ✓)</option>
                </select>
                <input type="date" value={pDate} onChange={e => setPDate(e.target.value)} />
                <textarea className="full" value={pDesc} onChange={e => setPDesc(e.target.value)} placeholder="Details — kya karna hai, links, notes..." />
              </div>
              <button type="submit" className="btn-add">+ Add karo</button>
            </form>
          </div>
          {!projects.length
            ? <div className="empty">📋<br />Koi project nahi<br />Upar se add karo</div>
            : sortedProjects.map(p => (
              <div key={p.id} className="card">
                <div className="ch">
                  <span className="ct" style={p.status === 'done' ? { textDecoration: 'line-through', opacity: 0.5 } : {}}>{p.title}</span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button className={`badge ${STATUS_CLASS[p.status]}`} onClick={() => cycleStatus(p)} title="Click karo status change karne ke liye">
                      {STATUS_LABEL[p.status]}
                    </button>
                    <button className="btn-del" onClick={() => delProject(p.id)}>🗑</button>
                  </div>
                </div>
                {p.date && <div className="cs">📅 {new Date(p.date).toLocaleDateString('en-IN')}</div>}
                {p.description && <div className="cs" style={{ marginTop: 5 }}>{p.description}</div>}
              </div>
            ))
          }
        </div>
      )}

      {/* NOTES */}
      {tab === 'notes' && (
        <div>
          <div className="fcard">
            <div className="flabel">Quick note</div>
            <form onSubmit={addNote}>
              <input value={nTitle} onChange={e => setNTitle(e.target.value)} placeholder="Title" style={{ width: '100%', marginBottom: 8 }} />
              <textarea value={nBody} onChange={e => setNBody(e.target.value)} placeholder="Kuch bhi — passwords, ideas, links, reminders..." style={{ width: '100%' }} />
              <button type="submit" className="btn-add">+ Save karo</button>
            </form>
          </div>
          {!notes.length
            ? <div className="empty">📝<br />Koi note nahi abhi</div>
            : notes.map(n => (
              <div key={n.id} className="card">
                <div className="ch">
                  <span className="ct">{n.title}</span>
                  <button className="btn-del" onClick={() => delNote(n.id)}>🗑</button>
                </div>
                <div className="cs">{new Date(n.created_at).toLocaleDateString('en-IN')}</div>
                {n.body && <div style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6, whiteSpace: 'pre-wrap', color: 'inherit' }}>{n.body}</div>}
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
