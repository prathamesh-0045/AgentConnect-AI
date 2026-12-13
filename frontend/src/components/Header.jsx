import { Bell } from 'lucide-react'

export default function Header({ active, status }) {
  const connected = status === 'Live connection'
  return <header className="topbar">
    <div className="breadcrumb">Workspace <span>/</span> <b>{active}</b></div>
    <div className="top-actions"><div className={`connection ${connected ? 'connected' : ''}`}><i/>{status}</div><button className="icon-button" type="button" aria-label="Notifications" title="Notifications"><Bell size={18}/></button><div className="top-avatar">PN</div></div>
  </header>
}
