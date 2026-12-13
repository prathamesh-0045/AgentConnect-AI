import { Activity, Users, Zap } from 'lucide-react'

const icons = { users: Users, activity: Activity, zap: Zap }
export default function StatCard({ title, value, suffix, note, detail, icon = 'activity', tone = 'lavender' }) {
  const Icon = icons[icon] || Activity
  return <article className="metric-card">
    <div className="metric-top"><span>{title}</span><div className={`metric-icon ${tone}`}><Icon size={17}/></div></div>
    <div className="metric-value">{value}<small> {suffix}</small></div>
    <div className="metric-foot"><span>{note}</span><span>{detail}</span></div>
  </article>
}
