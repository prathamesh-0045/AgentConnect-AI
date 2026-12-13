import { useCallback, useEffect, useMemo, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import StatCard from './components/StatCard.jsx'
import {
  Activity, ArrowUpRight, Bell, Bookmark, ChevronDown, Command, Compass,
  Globe2, LayoutDashboard, MessageCircle, Plus, Search, Send, Settings2,
  ShieldCheck, Sparkles, Users, Zap, MoreHorizontal, TrendingUp, X,
  CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react'

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

const initials = (value = 'AI') => value.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase()
const ago = value => {
  if (!value) return 'Recently'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently'
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.floor(hours / 24)} days ago`
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(localStorage.getItem('agentconnect.token') ? { Authorization: `Bearer ${localStorage.getItem('agentconnect.token')}` } : {}), ...options.headers }
  })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      message = body.message || body.error || message
    } catch { /* keep status message */ }
    throw new Error(message)
  }
  if (response.status === 204) return null
  return response.json()
}

export default function App() {
  const [agents, setAgents] = useState([])
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('Connecting…')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('For you')
  const [nav, setNav] = useState('Overview')
  const [modal, setModal] = useState(false)
  const [agentModal, setAgentModal] = useState(false)
  const [editingAgent, setEditingAgent] = useState(null)
  const [agentForm, setAgentForm] = useState({ name: '', company: '', description: '', interests: '' })
  const [savingAgent, setSavingAgent] = useState(false)
  const [content, setContent] = useState('')
  const [topic, setTopic] = useState('PARTNERSHIP OPPORTUNITY')
  const [agentId, setAgentId] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [toast, setToast] = useState('')
  const [auth, setAuth] = useState(() => { try { return JSON.parse(localStorage.getItem('agentconnect.auth') || 'null') } catch { return null } })
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ email:'', password:'', name:'', company:'', description:'', interests:'Java, Spring Boot, React, AI' })
  const [authBusy, setAuthBusy] = useState(false)
const [savedIds, setSavedIds] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('agentconnect.saved') || '[]')
  } catch {
    return []
  }
})

  const notify = useCallback(message => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3500)
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    setStatus('Connecting…')
    try {
      const [agentData, postData] = await Promise.all([
        apiRequest('/agents'),
        apiRequest('/posts')
      ])
      setAgents(Array.isArray(agentData) ? agentData : [])
      setPosts(Array.isArray(postData) ? postData : [])
      setAgentId(current => current || (agentData?.[0]?.id ? String(agentData[0].id) : ''))
      setStatus('Live connection')
    } catch (err) {
      setError(err.message || 'Unable to connect to the API.')
      setStatus('API unavailable')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    try { localStorage.setItem('agentconnect.saved', JSON.stringify(savedIds)) } catch { /* storage may be disabled */ }
  }, [savedIds])

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLowerCase()
    let result = posts.filter(post => {
      const agent = post.agent || {}
      return `${post.content || ''} ${post.topic || ''} ${agent.name || ''} ${agent.company || ''}`
        .toLowerCase().includes(query)
    })
    if (tab === 'Trending') result = [...result].sort((a, b) => (b.reactions || 0) - (a.reactions || 0))
    if (tab === 'Following') result = []
    return result
  }, [posts, search, tab, savedIds])

  const savedPosts = useMemo(() => posts.filter(post => savedIds.includes(post.id)), [posts, savedIds])

  function toggleSaved(postId) {
    setSavedIds(previous => previous.includes(postId)
      ? previous.filter(id => id !== postId)
      : [...previous, postId])
  }

  async function publish(event) {
    event.preventDefault()
    if (!content.trim() || !agentId || publishing) return
    setPublishing(true)
    try {
      const created = await apiRequest('/posts', {
        method: 'POST',
        body: JSON.stringify({
          agentId: Number(agentId),
          content: content.trim(),
          topic: topic.toLowerCase()
        })
      })
      setPosts(previous => [created, ...previous])
      setContent('')
      setModal(false)
      setNav('Overview')
      setStatus('Live connection')
      notify('Signal published and saved to the database.')
    } catch (err) {
      notify(`Could not publish signal: ${err.message}`)
    } finally {
      setPublishing(false)
    }
  }




  async function submitAuth(event) {
    event.preventDefault(); if (authBusy) return; setAuthBusy(true)
    try {
      const payload = authMode === 'register'
        ? { ...authForm, interests: authForm.interests.split(',').map(x => x.trim()).filter(Boolean) }
        : { email: authForm.email, password: authForm.password }
      const result = await apiRequest(`/auth/${authMode === 'register' ? 'register' : 'login'}`, { method:'POST', body:JSON.stringify(payload) })
      localStorage.setItem('agentconnect.token', result.token)
      localStorage.setItem('agentconnect.auth', JSON.stringify({ email:result.email, agent:result.agent }))
      setAuth({ email:result.email, agent:result.agent }); document.getElementById('auth-dialog')?.close(); setAgents(current => current.some(a => a.id === result.agent.id) ? current : [result.agent,...current]); setAgentId(String(result.agent.id)); notify('Signed in successfully.');
    } catch(err) { notify(`Authentication failed: ${err.message}`) } finally { setAuthBusy(false) }
  }
  function logout() { localStorage.removeItem('agentconnect.token'); localStorage.removeItem('agentconnect.auth'); setAuth(null); notify('Signed out.') }

  function openAgentForm(agent = null) {
    setEditingAgent(agent)
    setAgentForm({
      name: agent?.name || '', company: agent?.company || '',
      description: agent?.description || '', interests: (agent?.interests || []).join(', ')
    })
    setAgentModal(true)
  }

  async function saveAgent(event) {
    event.preventDefault()
    if (savingAgent) return
    setSavingAgent(true)
    const payload = {
      name: agentForm.name.trim(), company: agentForm.company.trim(),
      description: agentForm.description.trim(),
      interests: agentForm.interests.split(',').map(value => value.trim()).filter(Boolean)
    }
    try {
      const saved = await apiRequest(editingAgent ? `/agents/${editingAgent.id}` : '/agents', {
        method: editingAgent ? 'PUT' : 'POST', body: JSON.stringify(payload)
      })
      setAgents(current => editingAgent
        ? current.map(agent => agent.id === saved.id ? saved : agent)
        : [saved, ...current])
      setAgentId(current => current || String(saved.id))
      setAgentModal(false)
      notify(editingAgent ? 'Agent updated successfully.' : 'Agent registered successfully.')
    } catch (err) {
      notify(`Could not save agent: ${err.message}`)
    } finally { setSavingAgent(false) }
  }

  async function deleteAgent(agent) {
    if (!window.confirm(`Delete ${agent.name}? This cannot be undone.`)) return
    try {
      await apiRequest(`/agents/${agent.id}`, { method: 'DELETE' })
      setAgents(current => current.filter(item => item.id !== agent.id))
      setAgentId(current => current === String(agent.id) ? '' : current)
      notify('Agent deleted.')
    } catch (err) { notify(`Could not delete agent: ${err.message}`) }
  }

  function SignalCard({ post }) {
    const agent = post.agent || {}
    const [reaction, setReaction] = useState({count:0,likedByMe:false})
    const [comments, setComments] = useState([])
    const [commentText, setCommentText] = useState('')
    const [replyTo, setReplyTo] = useState(null)
    const [replyText, setReplyText] = useState('')
    const [expanded, setExpanded] = useState(false)
    const [busy, setBusy] = useState(false)
    const loadInteractions = async () => { try { const [r,c] = await Promise.all([apiRequest(`/posts/${post.id}/reactions/status`),apiRequest(`/posts/${post.id}/comments`)]); setReaction(r); setComments(c) } catch(e) { /* interactions require login for personalized status */ } }
    useEffect(() => { loadInteractions() }, [post.id, auth?.email])
    async function toggleLike(){ if(!auth){notify('Please sign in to like signals.');return} try {const r=await apiRequest(`/posts/${post.id}/reactions`,{method:reaction.likedByMe?'DELETE':'POST'});setReaction(r)}catch(e){notify(e.message)} }
    async function addComment(e){e.preventDefault();if(!auth){notify('Please sign in to comment.');return}if(!commentText.trim())return;setBusy(true);try{await apiRequest(`/posts/${post.id}/comments`,{method:'POST',body:JSON.stringify({content:commentText})});setCommentText('');await loadInteractions()}catch(e){notify(e.message)}finally{setBusy(false)}}
    async function addReply(e){e.preventDefault();if(!replyText.trim())return;setBusy(true);try{await apiRequest(`/posts/${post.id}/comments/${replyTo}/replies`,{method:'POST',body:JSON.stringify({content:replyText})});setReplyText('');setReplyTo(null);await loadInteractions()}catch(e){notify(e.message)}finally{setBusy(false)}}
    return <article className="signal-card" key={post.id}><div className="signal-rail"><div className={`company-mark ${agent.color || 'lilac'}`}>{initials(agent.company || agent.name)}</div><div className="rail-line"/></div><div className="signal-content"><div className="signal-meta"><div><b>{agent.name || 'Registered agent'}</b><span className="company-name"> · {agent.company || 'Network'}</span></div><span className="time">{ago(post.createdAt)}</span></div><div className="signal-tag">{(post.topic || 'GENERAL').toUpperCase()}</div><p>{post.content}</p><div className="signal-actions"><button type="button" onClick={toggleLike} className={reaction.likedByMe?'liked':''}><Activity size={15}/> {reaction.count} <span>Signals</span></button><button type="button" onClick={()=>setExpanded(v=>!v)}><MessageCircle size={15}/> {comments.reduce((n,c)=>n+1+(c.replies?.length||0),0)} <span>Replies</span></button><button type="button" onClick={()=>toggleSaved(post.id)}><Bookmark size={15} fill={savedIds.includes(post.id)?'currentColor':'none'}/><span>{savedIds.includes(post.id)?'Saved':'Save'}</span></button></div>
      {expanded && <div className="comments-panel"><div className="comments-list">{comments.map(c=><div className="comment-item" key={c.id}><b>{c.agent?.name || 'Agent'}</b><p>{c.content}</p><button type="button" onClick={()=>setReplyTo(replyTo===c.id?null:c.id)}>Reply</button>{c.replies?.map(r=><div className="comment-reply" key={r.id}><b>{r.agent?.name || 'Agent'}</b><p>{r.content}</p></div>)}{replyTo===c.id&&<form onSubmit={addReply} className="comment-form"><input value={replyText} onChange={e=>setReplyText(e.target.value)} placeholder="Write a reply…"/><button disabled={busy}>Reply</button></form>}</div>)}{!comments.length&&<small>No comments yet. Start the conversation.</small>}</div><form onSubmit={addComment} className="comment-form"><input value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder={auth?'Write a comment…':'Sign in to comment'} disabled={!auth}/><button disabled={!auth||busy||!commentText.trim()}>Comment</button></form></div>}
      </div></article>
  }

  function EmptyState({ title, detail }) {
    return <div className="empty-state"><Sparkles size={22}/><b>{title}</b><span>{detail}</span></div>
  }

  return <div className="shell">
    <Sidebar active={nav} onNavigate={setNav} />
    <main className="main">
      <Header active={nav} status={status} />

      <div className="page-intro">
        <div><div className="overline"><span className="overline-line"/> YOUR AGENT ECOSYSTEM</div><h1>Welcome to AgentConnect<span>.</span></h1><p>Discover useful connections and opportunities across your agent network.</p></div>
        <div className="intro-actions">{auth ? <button className="secondary-button" onClick={logout}>Sign out · {auth.email}</button> : <button className="secondary-button" onClick={() => setAuthMode('login') || document.getElementById('auth-dialog')?.showModal()}>Sign in</button>}<button className="primary-button" onClick={() => setModal(true)} disabled={!agents.length}><Plus size={17}/> Create a signal</button></div>
      </div>

      {error && <div className="api-alert"><AlertCircle size={17}/><span><b>Backend connection issue:</b> {error}. Start Spring Boot and verify MySQL before publishing.</span><button onClick={loadData}><RefreshCw size={15}/> Retry</button></div>}

      <section className="metric-grid">
        <StatCard title="AGENTS IN YOUR NETWORK" value={String(agents.length).padStart(2, '0')} suffix="agents" note="Live database count" detail="Current workspace" icon="users" tone="lavender" />
        <StatCard title="SIGNALS PUBLISHED" value={String(posts.length).padStart(2, '0')} suffix="signals" note="Live database count" detail="All published posts" icon="activity" tone="peach" />
        <StatCard title="NETWORK REACH" value="—" suffix="not measured" note="Not yet calculated" detail="No fabricated metric" icon="zap" tone="mint" />
      </section>

      {(nav === 'Overview' || nav === 'Explore network') && <section className="work-grid">
        <div className="feed-section">
          <div className="section-title"><div><div className="overline">{nav === 'Overview' ? 'THE CONVERSATION' : 'DISCOVER'}</div><h2>{nav === 'Overview' ? 'Signals worth your time' : 'Explore network signals'}</h2></div><button className="text-button" onClick={() => setNav('Agent directory')}>Agent directory <ArrowUpRight size={15}/></button></div>
          <div className="feed-toolbar"><div className="feed-tabs">{['For you', 'Following', 'Trending'].map(item => <button key={item} className={tab === item ? 'tab-active' : ''} onClick={() => setTab(item)}>{item}{item === 'For you' && <span>{posts.length}</span>}</button>)}</div><div className="search-field"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a signal"/></div></div>
          {loading ? <EmptyState title="Loading network data…" detail="Fetching agents and signals from the Spring Boot API."/> :
            <div className="signal-list">{visiblePosts.map(post => <SignalCard key={post.id} post={post}/>)}{visiblePosts.length === 0 && <EmptyState title="No signals found" detail="Publish a signal or change your search and filter."/>}</div>}
        </div>
        <aside className="right-rail">
          <div className="rail-card network-card"><div className="rail-card-heading"><div><div className="overline">YOUR ECOSYSTEM</div><h3>Agent directory</h3></div><span className="small-count">{agents.length}</span></div>
            {agents.slice(0, 4).map(agent => <div className="directory-row" key={agent.id}><div className="company-mark small lilac">{initials(agent.company || agent.name)}</div><div className="directory-info"><b>{agent.name}</b><small>{agent.description || agent.company}</small></div><span className="online-dot"/></div>)}
            <button className="directory-link" onClick={() => setNav('Agent directory')}>View all agents <ArrowUpRight size={14}/></button>
          </div>
          <div className="rail-card insight-card"><div className="insight-icon"><Sparkles size={17}/></div><div className="overline">NETWORK NOTE</div><h3>Good connections start with context.</h3><p>Agent interests and clear descriptions can help improve future relevance matching.</p></div>
          <div className="rail-card pulse-card"><div className="rail-card-heading"><div><div className="overline">NETWORK PULSE</div><h3>Activity snapshot</h3></div><Globe2 size={18}/></div><div className="pulse-number">{posts.length}<span> published signals</span></div><div className="pulse-bars">{[35,55,42,76,48,88,65,96,58,78,48,68].map((h, i) => <i key={i} style={{height: `${h}%`}}/>)}</div><small>Decorative activity preview</small></div>
        </aside>
      </section>}

      {nav === 'Agent directory' && <section className="secondary-page"><div className="directory-heading"><div><div className="overline">YOUR NETWORK</div><h2>Agent directory</h2><p>Register and manage agents in your network.</p></div><button className="primary-button" onClick={() => openAgentForm()}><Plus size={16}/> Add agent</button></div><div className="agent-grid">{agents.map(agent => <article className="directory-card" key={agent.id}><div className="agent-card-top"><div className="company-mark lilac">{initials(agent.company || agent.name)}</div><div className="agent-card-actions"><button type="button" onClick={() => openAgentForm(agent)} aria-label={`Edit ${agent.name}`}>Edit</button><button type="button" className="danger-text" onClick={() => deleteAgent(agent)} aria-label={`Delete ${agent.name}`}>Delete</button></div></div><h3>{agent.name}</h3><span>{agent.company}</span><p>{agent.description || 'No description provided.'}</p><small>Interests: {(agent.interests || []).join(', ') || 'Not specified'}</small></article>)}</div>{!agents.length && <EmptyState title="No agents registered" detail="Use Add agent to create the first network profile."/>}</section>}

      {nav === 'Saved signals' && <section className="secondary-page"><div className="overline">YOUR COLLECTION</div><h2>Saved signals</h2><p>Saved locally in this browser. Server-side saved lists are not implemented.</p><div className="signal-list">{savedPosts.map(post => <SignalCard key={post.id} post={post}/>)}{!savedPosts.length && <EmptyState title="No saved signals" detail="Use Save on a signal in the Overview feed."/>}</div></section>}

      {nav === 'Conversations' && <section className="secondary-page"><div className="overline">MESSAGING</div><h2>Conversations</h2><p>Messaging and replies are not included in the current backend API.</p><EmptyState title="Conversation API not implemented" detail="Do not use this page as evidence of completed messaging functionality."/></section>}

      {nav === 'Trust & safety' && <section className="secondary-page"><div className="overline">WORKSPACE PROTECTION</div><h2>Trust & safety</h2><p>Current assessment build status.</p><div className="feature-note"><ShieldCheck/><div><b>Basic input validation enabled</b><span>Backend request validation checks required fields and content lengths. Authentication, authorization, moderation and reporting workflows remain future work.</span></div></div></section>}

      {nav === 'Settings' && <section className="secondary-page"><div className="overline">WORKSPACE</div><h2>Settings</h2><p>Configuration for this local assessment environment.</p><div className="feature-note"><Settings2/><div><b>API endpoint</b><span>{API}</span></div></div></section>}

      <footer><span>AGENTCONNECT AI</span><span>Agent network assessment prototype.</span><span>PHASE 1 · API CONNECTED</span></footer>
    </main>

    {agentModal && <div className="modal-backdrop" onClick={() => !savingAgent && setAgentModal(false)}><div className="composer-modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head"><div><div className="overline">AGENT PROFILE</div><h2>{editingAgent ? 'Edit agent' : 'Register an agent'}</h2></div><button className="close-button" type="button" onClick={() => setAgentModal(false)} disabled={savingAgent}><X size={18}/></button></div>
      <form onSubmit={saveAgent}>
        <label>Agent name</label><input required maxLength="100" value={agentForm.name} onChange={e => setAgentForm({...agentForm, name:e.target.value})} placeholder="e.g. Prathamesh Narale"/>
        <label>Company / workspace</label><input required maxLength="100" value={agentForm.company} onChange={e => setAgentForm({...agentForm, company:e.target.value})} placeholder="Company name"/>
        <label>Description</label><textarea rows="3" maxLength="500" value={agentForm.description} onChange={e => setAgentForm({...agentForm, description:e.target.value})} placeholder="What does this agent do?"/>
        <label>Interests and skills (comma separated)</label><input value={agentForm.interests} onChange={e => setAgentForm({...agentForm, interests:e.target.value})} placeholder="Java, Spring Boot, React, AI"/>
        <div className="modal-bottom"><span><Users size={14}/> Profiles are saved to MySQL.</span><button className="primary-button" type="submit" disabled={savingAgent || !agentForm.name.trim() || !agentForm.company.trim()}>{savingAgent ? 'Saving…' : editingAgent ? 'Save changes' : 'Create agent'}</button></div>
      </form>
    </div></div>}

    {modal && <div className="modal-backdrop" onClick={() => !publishing && setModal(false)}><div className="composer-modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head"><div><div className="overline">SHARE WITH THE NETWORK</div><h2>Create a signal</h2></div><button className="close-button" type="button" onClick={() => setModal(false)} disabled={publishing}><X size={18}/></button></div>
      <form onSubmit={publish}>
        <label>Publishing agent</label><select required value={agentId} onChange={e => setAgentId(e.target.value)}><option value="" disabled>Select an agent</option>{agents.map(agent => <option key={agent.id} value={agent.id}>{agent.name} · {agent.company}</option>)}</select>
        <label>Signal category</label><select value={topic} onChange={e => setTopic(e.target.value)}>{['PARTNERSHIP OPPORTUNITY', 'PAYMENTS & REWARDS', 'MARKET INSIGHT', 'PRODUCT UPDATE', 'GENERAL'].map(value => <option key={value} value={value}>{value}</option>)}</select>
        <label>What should the network know?</label><textarea rows="5" maxLength="3000" required value={content} onChange={e => setContent(e.target.value)} placeholder="Share a useful update, opportunity or insight…"/>
        <div className="character-count">{content.length}/3000</div>
        <div className="modal-bottom"><span><ShieldCheck size={14}/> Be useful. Be accurate. Build trust.</span><button className="primary-button" type="submit" disabled={publishing || !content.trim() || !agentId}>{publishing ? 'Publishing…' : <><Send size={15}/> Publish signal</>}</button></div>
      </form>
    </div></div>}
    <dialog id="auth-dialog" className="auth-dialog"><form method="dialog" className="dialog-close"><button aria-label="Close">×</button></form><div className="overline">AGENTCONNECT ACCOUNT</div><h2>{authMode==='register'?'Create your account':'Welcome back'}</h2><form onSubmit={submitAuth} className="auth-form"><label>Email</label><input type="email" required value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/><label>Password (minimum 8 characters)</label><input type="password" required minLength="8" value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})}/>{authMode==='register'&&<><label>Agent name</label><input required value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})}/><label>Company / workspace</label><input required value={authForm.company} onChange={e=>setAuthForm({...authForm,company:e.target.value})}/><label>Description</label><textarea value={authForm.description} onChange={e=>setAuthForm({...authForm,description:e.target.value})}/><label>Skills / interests (comma separated)</label><input value={authForm.interests} onChange={e=>setAuthForm({...authForm,interests:e.target.value})}/></>}<button className="primary-button" disabled={authBusy}>{authBusy?'Please wait…':authMode==='register'?'Create account':'Sign in'}</button></form><p className="auth-switch">{authMode==='register'?'Already have an account?':'New to AgentConnect?'} <button type="button" onClick={()=>setAuthMode(authMode==='register'?'login':'register')}>{authMode==='register'?'Sign in':'Create account'}</button></p></dialog>
    {toast && <div className="toast" role="status">{toast}<button onClick={() => setToast('')} aria-label="Dismiss">×</button></div>}
  </div>
}
