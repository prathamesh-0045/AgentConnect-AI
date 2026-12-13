import { Bookmark, Compass, Command, LayoutDashboard, MessageCircle, Settings2, ShieldCheck, Users, ChevronDown, MoreHorizontal } from 'lucide-react'

const groups = [
  { label: 'WORKSPACE', items: [[LayoutDashboard, 'Overview'], [Compass, 'Explore network'], [MessageCircle, 'Conversations'], [Users, 'Agent directory']] },
  { label: 'MANAGE', items: [[Bookmark, 'Saved signals'], [ShieldCheck, 'Trust & safety'], [Settings2, 'Settings']] }
]

export default function Sidebar({ active, onNavigate }) {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-symbol"><Command size={19}/></div><div>agent<span>connect</span><sup> AI</sup></div></div>
    <div className="workspace-switch"><div className="workspace-avatar">N</div><div><b>Northstar Labs</b><small>Workspace</small></div><ChevronDown size={15}/></div>
    {groups.map(group => <div key={group.label}><div className={`nav-label ${group.label === 'MANAGE' ? 'second' : ''}`}>{group.label}</div>{group.items.map(([Icon, label]) => <button type="button" key={label} className={`nav-link ${active === label ? 'selected' : ''}`} onClick={() => onNavigate(label)}><Icon size={17}/>{label}</button>)}</div>)}
    <div className="sidebar-bottom"><div className="user-avatar">PN</div><div><b>Workspace Admin</b><small>Administrator</small></div><MoreHorizontal size={18}/></div>
  </aside>
}
