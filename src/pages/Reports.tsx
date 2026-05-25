import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileDown, 
  FileSpreadsheet, 
  FilePieChart, 
  Calendar, 
  Users, 
  Landmark,
  ArrowUpRight,
  Search,
  Zap,
  X
} from 'lucide-react'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { PremiumButton } from '../components/ui/PremiumButton'
import { cn } from '../lib/utils'

const Reports: React.FC = () => {
  const { t, i18n } = useTranslation()
  const [showBuilderComingSoon, setShowBuilderComingSoon] = useState(false)

  const reportTypes = [
    { title: t('Annual Audit'), desc: t('Detailed yearly breakdown of member contributions and bonuses.'), icon: Calendar, color: 'text-primary', bg: 'bg-primary/10' },
    { title: t('Monthly Statements'), desc: t('Export monthly ledgers with granular deposit and late fee records.'), icon: FileSpreadsheet, color: 'text-success', bg: 'bg-success/10' },
    { title: t('Member Ledger'), desc: t('Complete historical statement for individual members.'), icon: Users, color: 'text-secondary', bg: 'bg-secondary/10' },
    { title: t('Loan Statements'), desc: t('Historical loan issuance, interest collected, and pending amounts.'), icon: Landmark, color: 'text-warning', bg: 'bg-warning/10' },
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12 pb-20"
    >
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-secondary">
             <FileSpreadsheet size={16} className="animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.5em]">{t('Ledger Reports')}</span>
          </div>
          <h2 className="text-5xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>वित्तीय रिपोर्टिंग <br /> एवं एक्सपोर्ट।</> : <>Ledger Export <br /> & Reporting.</>}
          </h2>
        </div>
        <div className="flex items-center space-x-4 bg-white/5 p-2 rounded-[2rem] border border-white/10 backdrop-blur-xl">
           <div className="relative group/search">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input type="text" placeholder={t('Search report type')} className="bg-transparent border-none pl-12 pr-6 py-2 outline-none text-sm font-bold text-white placeholder:text-slate-700" />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {reportTypes.map((report, idx) => (
          <motion.div
            key={report.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <SpotlightCard className="group h-full flex flex-col p-10 bg-slate-900/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors duration-700" />
              
              <div className="flex justify-between items-start mb-8">
                <div className={cn("p-5 rounded-[1.5rem] border border-white/5 shadow-xl transition-transform duration-500 group-hover:scale-110", report.bg, report.color)}>
                  <report.icon size={32} />
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <h4 className="text-2xl font-bold text-white tracking-tight">{report.title}</h4>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{report.desc}</p>
              </div>

              <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
                 <div className="flex space-x-3">
                   {['PDF', 'XLSX'].map((fmt) => (
                     <button key={fmt} className="px-5 py-2.5 bg-black/40 hover:bg-primary hover:text-black border border-white/5 rounded-xl text-[10px] font-black tracking-widest transition-all duration-300">{fmt}</button>
                   ))}
                 </div>
                 <button className="flex items-center text-primary text-[10px] font-black uppercase tracking-[0.2em] group/link">
                   <span>{t('Generate Report')}</span>
                   <ArrowUpRight size={14} className="ml-2 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                 </button>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="relative p-1 rounded-[3rem] bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20">
           <div className="bg-slate-950 rounded-[2.9rem] p-12 flex flex-col lg:flex-row items-center justify-between gap-12 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,229,255,0.05),transparent)] pointer-events-none" />
              
              <div className="space-y-6 text-center lg:text-left z-10">
                 <div className="flex items-center justify-center lg:justify-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                       <FilePieChart size={24} />
                    </div>
                    <h4 className="text-3xl font-bold tracking-tighter text-white">{t('Custom Report Builder')}</h4>
                 </div>
                 <p className="text-slate-500 max-w-md text-lg leading-relaxed font-medium">
                    {t('Design advanced custom queries combining members, loans, and monthly ledgers.')}
                 </p>
              </div>

              <PremiumButton 
                size="lg" 
                className="h-20 px-12 rounded-[2rem] text-lg shadow-primary/30 z-10"
                onClick={() => setShowBuilderComingSoon(true)}
              >
                 {t('Open Builder')}
              </PremiumButton>
           </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showBuilderComingSoon && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBuilderComingSoon(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-slate-900 border border-white/10 p-12 rounded-[3rem] shadow-2xl max-w-lg text-center space-y-8"
            >
               <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mx-auto">
                  <Zap size={48} className="fill-current" />
               </div>
               <div className="space-y-4">
                  <h3 className="text-3xl font-bold text-white tracking-tight">{t('Under Development')}</h3>
                  <p className="text-slate-400 font-medium leading-relaxed">
                    {t('The Advanced Report Builder is currently being calibrated for high-precision audit generation. Expected deployment: Q3 2026.')}
                  </p>
               </div>
               <PremiumButton onClick={() => setShowBuilderComingSoon(false)} className="w-full h-16 rounded-2xl">
                  {t('Acknowledge')}
               </PremiumButton>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Reports