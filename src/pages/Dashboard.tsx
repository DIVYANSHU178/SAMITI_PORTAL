import React, { useMemo, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  Wallet,
  Landmark,
  PiggyBank,
  History,
  TrendingUp,
  PieChart,
  Activity,
  Gift,
  Zap,
  ArrowUpRight,
  Database
} from 'lucide-react'
import { cn } from '../lib/utils'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { supabase } from '../lib/supabase'

const Dashboard: React.FC = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [dbStats, setDbStats] = useState({ members: 0, deposits: 0, loans: 0, bonus: 0, collections: 0 })
  const [activities, setActivities] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      // 1. Fetch Stats
      const { count: membersCount } = await supabase.from('members').select('*', { count: 'exact', head: true })
      const { data: yearlyData } = await supabase.from('yearly_records').select('yearly_deposit, pending_loan, bonus_amount')
      const { data: monthlyData } = await supabase.from('monthly_records').select('total_paid')

      const deposits = yearlyData?.reduce((acc, r) => acc + (Number(r.yearly_deposit) || 0), 0) || 0
      const loans = yearlyData?.reduce((acc, r) => acc + (Number(r.pending_loan) || 0), 0) || 0
      const bonus = yearlyData?.reduce((acc, r) => acc + (Number(r.bonus_amount) || 0), 0) || 0
      const collections = monthlyData?.reduce((acc, r) => acc + (Number(r.total_paid) || 0), 0) || 0

      setDbStats({
        members: membersCount || 0,
        deposits,
        loans,
        bonus,
        collections
      })

      // 2. Fetch Activities (Most recently updated records)
      const { data: recentMonthly } = await supabase
        .from('monthly_records')
        .select('*, members(name_hindi, member_number)')
        .order('updated_at', { ascending: false })
        .limit(5)

      const { data: recentYearly } = await supabase
        .from('yearly_records')
        .select('*, members(name_hindi, member_number)')
        .order('updated_at', { ascending: false })
        .limit(5)

      const mergedActivities = [
        ...(recentMonthly || []).map(m => ({
          id: m.id,
          type: 'Monthly Entry',
          member: m.members?.name_hindi,
          member_no: m.members?.member_number,
          amount: m.total_paid,
          date: new Date(m.updated_at).toLocaleString(),
          color: 'text-primary'
        })),
        ...(recentYearly || []).map(y => ({
          id: y.id,
          type: 'Yearly Audit',
          member: y.members?.name_hindi,
          member_no: y.members?.member_number,
          amount: y.yearly_deposit,
          date: new Date(y.updated_at).toLocaleString(),
          color: 'text-warning'
        }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8)

      setActivities(mergedActivities)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const stats = [
    { label: t('Total Members'), value: dbStats.members.toString(), icon: Users, color: 'text-primary', bg: 'from-primary/20 to-transparent' },
    { label: t('Yearly Deposits'), value: `₹${dbStats.deposits.toLocaleString()}`, icon: PiggyBank, color: 'text-success', bg: 'from-success/20 to-transparent' },
    { label: t('Pending Loans'), value: `₹${dbStats.loans.toLocaleString()}`, icon: Landmark, color: 'text-warning', bg: 'from-warning/20 to-transparent' },
    { label: t('Total Collections'), value: `₹${dbStats.collections.toLocaleString()}`, icon: Wallet, color: 'text-secondary', bg: 'from-secondary/20 to-transparent' },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-10"
    >
      {/* Cinematic Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <motion.h2 variants={itemVariants} className="text-6xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>समिति वित्तीय <br /> अवलोकन।</> : <>Samiti Financial <br /> Overview.</>}
          </motion.h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-sm ml-1">{t('Real-time Intelligence Engine')}</p>
        </div>
        <div className="flex gap-4">
           <div className={`px-6 py-3 rounded-2xl border ${activities.length > 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-500'} flex items-center text-xs font-black uppercase tracking-widest`}>
              <Database size={14} className="mr-3" />
              {isLoading ? t('Syncing...') : t('System Live')}
           </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div key={stat.label} variants={itemVariants}>
            <SpotlightCard className="p-0 border-none bg-slate-900/40 relative overflow-hidden group">
              <div className={cn("absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r", stat.bg)} />
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div className={cn("p-4 rounded-2xl bg-white/5 border border-white/5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6", stat.color)}>
                    <stat.icon size={24} />
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 text-[14px] font-black uppercase tracking-widest">{stat.label}</p>
                  <h3 className="text-4xl font-bold mt-2 tabular-nums tracking-tighter text-white">{stat.value}</h3>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 gap-8">
        {/* Ledger Summary Card */}
        <motion.div variants={itemVariants} className="w-full">
           <SpotlightCard className="min-h-[600px] flex flex-col p-0 bg-slate-900/40 overflow-hidden">
              <div className="p-10 border-b border-white/5 flex items-center justify-between">
                 <div className="flex items-center space-x-6">
                    <div className="p-4 bg-primary/10 rounded-2xl text-primary shadow-[0_0_20px_rgba(0,229,255,0.15)]">
                       <Activity size={24} />
                    </div>
                    <div>
                       <h4 className="text-2xl font-bold text-white tracking-tight">{t('Live Activity Stream')}</h4>
                       <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">{t('Recent User Modifications')}</p>
                    </div>
                 </div>
                 
                 <div className="flex items-center space-x-6 bg-white/5 px-8 py-4 rounded-2xl border border-white/5">
                    <div className="flex items-center space-x-3">
                      <Gift size={20} className="text-purple-400" />
                      <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t('Yearly Bonus')}</span>
                    </div>
                    <div className="h-8 w-[1px] bg-white/10" />
                    <h4 className="text-3xl font-bold tabular-nums text-white">₹{dbStats.bonus.toLocaleString()}</h4>
                 </div>
              </div>
              
              <div className="flex-1 p-10">
                 {activities.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {activities.map((act, i) => (
                          <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            key={act.id + act.type} 
                            className="p-6 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between group hover:bg-white/[0.08] transition-all"
                          >
                             <div className="flex items-center space-x-6">
                                <div className={cn("p-3 rounded-xl bg-black/20 border border-white/5", act.color)}>
                                   <Zap size={18} />
                                </div>
                                <div>
                                   <div className="flex items-center space-x-3 mb-1">
                                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{act.type}</span>
                                      <div className="w-1 h-1 bg-slate-700 rounded-full" />
                                      <span className="text-[10px] font-bold text-slate-400">{act.date}</span>
                                   </div>
                                   <h5 className="font-bold text-lg text-white">ID {act.member_no} • {act.member}</h5>
                                </div>
                             </div>
                             <div className="text-right">
                                <p className="text-xs font-bold text-slate-500 uppercase mb-1">{t('Transaction')}</p>
                                <p className="text-xl font-bold text-white tracking-tighter">₹{act.amount.toLocaleString()}</p>
                             </div>
                          </motion.div>
                       ))}
                    </div>
                 ) : (
                    <div className="h-full flex flex-col items-center justify-center border border-dashed border-white/10 rounded-[3rem] bg-black/20">
                       <History size={64} className="text-slate-800 mb-6" />
                       <p className="text-slate-500 font-bold text-lg uppercase tracking-[0.3em]">{isLoading ? t('Syncing Neural Data...') : t('No Recent Updates')}</p>
                    </div>
                 )}
              </div>
           </SpotlightCard>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default Dashboard
