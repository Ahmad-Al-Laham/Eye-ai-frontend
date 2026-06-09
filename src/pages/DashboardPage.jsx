import { motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Users, Activity, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react'
import { selectCurrentUser } from '../features/auth/authSlice'
import { useGetPatientsQuery } from '../services/patientsApi'

const StatCard = ({ icon: Icon, label, value, trend, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.35 }}
    className="card flex items-start gap-4"
  >
    <div className="w-11 h-11 bg-primary/15 rounded-xl flex items-center justify-center flex-shrink-0">
      <Icon className="w-5 h-5 text-primary" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-white/50 mb-0.5">{label}</p>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
      {trend && <p className="text-xs text-green-400 mt-0.5">{trend}</p>}
    </div>
  </motion.div>
)

export default function DashboardPage() {
  const user = useSelector(selectCurrentUser)
  const { data: patients } = useGetPatientsQuery()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <p className="text-white/40 text-sm">{greeting}</p>
        <h1 className="font-display text-3xl font-bold text-white mt-0.5">
          {user?.full_name || user?.username || 'Doctor'} 👋
        </h1>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Users} label="Total Patients" value={patients?.length ?? '—'} delay={0} />
        <StatCard icon={Activity} label="Analyses Run" value="—" trend="AI-powered insights" delay={0.05} />
        <StatCard icon={TrendingUp} label="Accuracy Score" value="—" trend="Based on feedback" delay={0.1} />
      </div>

      {/* Quick actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-6"
      >
        <h2 className="font-display text-lg font-semibold text-white mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { to: '/patients', icon: Users, title: 'Manage Patients', desc: 'View and manage your patient roster' },
            { to: '/chat', icon: MessageSquare, title: 'AI Chat', desc: 'Start an AI analysis conversation' },
          ].map(({ to, icon: Icon, title, desc }) => (
            <Link
              key={to}
              to={to}
              className="card group hover:border-primary/30 hover:shadow-glow-sm transition-all duration-200 flex items-center gap-4"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm">{title}</p>
                <p className="text-xs text-white/40 mt-0.5">{desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
