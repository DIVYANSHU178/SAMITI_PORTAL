import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Shield, 
  Database, 
  Languages, 
  Palette,
  CloudLightning,
  Fingerprint,
  Smartphone,
  Cpu,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  Bell,
  ShieldAlert
} from 'lucide-react'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { PremiumButton } from '../components/ui/PremiumButton'
import { cn } from '../lib/utils'

const Settings: React.FC = () => {
  const { t, i18n } = useTranslation()
  const [activeTab, setActiveTab] = useState('core')
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<string | null>(null)

  // Local state for toggles
  const [settings, setSettings] = useState({
    obsidianMode: true,
    twoFactor: false,
    sessionPersistence: true,
    desktopNotifications: true,
    mobileBridge: false
  })

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleLanguageChange = (code: string) => {
    i18n.changeLanguage(code)
    localStorage.setItem('lng', code)
    document.documentElement.lang = code
  }

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setLastSaved(new Date().toLocaleTimeString())
    }, 1500)
  }

  const tabs = [
    { id: 'core', label: t('General Settings'), icon: Cpu },
    { id: 'identity', label: t('Security & Access'), icon: Fingerprint },
    { id: 'blockchain', label: t('Cloud Backup'), icon: Database },
    { id: 'peripheral', label: t('Notifications'), icon: Smartphone },
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12 pb-20"
    >
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-primary">
             <Cpu size={16} className="fill-current" />
             <span className="text-[10px] font-black uppercase tracking-[0.5em]">{t('System Core Configuration')}</span>
          </div>
          <h2 className="text-5xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>वातावरण <br /> प्राथमिकताएं।</> : <>Environment <br /> Preferences.</>}
          </h2>
        </div>
        <div className="flex items-center space-x-4 bg-emerald-500/10 px-6 py-3 rounded-2xl border border-emerald-500/20 text-emerald-400">
           <RefreshCw size={14} className={cn(isSaving ? "animate-spin" : "")} />
           <span className="text-[10px] font-black uppercase tracking-widest">{t('Sync Status')}: 100%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-1 space-y-3">
          {tabs.map((item) => (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={cn(
              "w-full flex items-center justify-between p-5 rounded-2xl font-bold text-sm transition-all group",
              activeTab === item.id ? "bg-primary text-black shadow-lg shadow-primary/20" : "bg-white/5 border border-white/5 text-slate-500 hover:text-white hover:bg-white/10"
            )}>
              <div className="flex items-center space-x-4">
                 <item.icon size={18} />
                 <span>{item.label}</span>
              </div>
              <ArrowRight size={14} className={cn("transition-transform group-hover:translate-x-1", activeTab !== item.id && "opacity-0")} />
            </button>
          ))}
        </div>

        <div className="xl:col-span-3 space-y-8">
          <SpotlightCard className="p-10 bg-slate-900/40">
            <AnimatePresence mode="wait">
              {activeTab === 'core' && (
                <motion.div 
                  key="core"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                  <section className="space-y-8">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-primary/10 rounded-xl text-primary"><Palette size={20} /></div>
                        <h4 className="text-xl font-bold tracking-tight">{t('Interface Archetype')}</h4>
                      </div>
                      <div 
                        onClick={() => toggleSetting('obsidianMode')}
                        className="p-8 bg-black/40 rounded-[2rem] border border-white/5 flex items-center justify-between group cursor-pointer hover:border-primary/20 transition-all"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-white uppercase tracking-widest text-xs">{t('Deep Obsidian Mode')}</p>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">{t('Optimized for high-contrast financial monitoring and low-light environments.')}</p>
                        </div>
                        <div className={cn(
                            "w-14 h-8 rounded-full flex items-center px-1.5 transition-all duration-500",
                            settings.obsidianMode ? "bg-primary shadow-[0_0_15px_rgba(0,229,255,0.4)]" : "bg-white/10"
                        )}>
                          <motion.div 
                            layout
                            className={cn("w-5 h-5 bg-black rounded-full", settings.obsidianMode ? "ml-auto" : "ml-0")} 
                          />
                        </div>
                      </div>
                  </section>

                  <section className="space-y-8">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-secondary/10 rounded-xl text-secondary"><Languages size={20} /></div>
                        <h4 className="text-xl font-bold tracking-tight">{t('Localization Protocol')}</h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          { label: t('English (US)'), code: 'en', desc: t('Standard Technical Edition') },
                          { label: t('Hindi (IN)'), code: 'hi', desc: t('Regional Cultural Edition') }
                        ].map((lang) => (
                          <button 
                            key={lang.code}
                            onClick={() => handleLanguageChange(lang.code)}
                            className={cn(
                              "p-8 rounded-[2rem] border transition-all text-left group relative overflow-hidden",
                              i18n.language === lang.code ? "bg-secondary border-secondary/50 text-white shadow-2xl shadow-secondary/20" : "bg-black/20 border-white/5 text-slate-500 hover:border-white/20"
                            )}
                          >
                              <div className={cn("absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-20", i18n.language === lang.code ? "bg-white" : "bg-white/10")} />
                              <p className="font-black text-xs uppercase tracking-[0.2em] mb-2">{lang.label}</p>
                              <p className="text-xs font-bold opacity-60 leading-relaxed">{lang.desc}</p>
                          </button>
                        ))}
                      </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'identity' && (
                <motion.div 
                  key="identity"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                   <section className="space-y-8">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-warning/10 rounded-xl text-warning"><Fingerprint size={20} /></div>
                        <h4 className="text-xl font-bold tracking-tight">{t('Administrative Biometrics')}</h4>
                      </div>
                      <div className="p-8 bg-black/40 rounded-[2rem] border border-white/5 space-y-6">
                        <div className="flex items-center justify-between cursor-pointer group" onClick={() => toggleSetting('twoFactor')}>
                           <div>
                              <p className="font-bold text-white uppercase tracking-widest text-xs">{t('Two-Factor Authentication')}</p>
                              <p className="text-xs text-slate-500 mt-1">{t('Secure your account with an extra layer of protection.')}</p>
                           </div>
                           <div className={cn(
                               "w-14 h-8 rounded-full flex items-center px-1.5 transition-all",
                               settings.twoFactor ? "bg-primary shadow-[0_0_15px_rgba(0,229,255,0.4)]" : "bg-white/5 border border-white/10"
                           )}>
                              <motion.div layout className={cn("w-5 h-5 rounded-full", settings.twoFactor ? "bg-black ml-auto" : "bg-slate-600 ml-0")} />
                           </div>
                        </div>
                        <div className="h-[1px] bg-white/5" />
                        <div className="flex items-center justify-between cursor-pointer group" onClick={() => toggleSetting('sessionPersistence')}>
                           <div>
                              <p className="font-bold text-white uppercase tracking-widest text-xs">{t('Session Persistence')}</p>
                              <p className="text-xs text-slate-500 mt-1">{t('Keep me logged in on this device for 30 days.')}</p>
                           </div>
                           <div className={cn(
                               "w-14 h-8 rounded-full flex items-center px-1.5 transition-all",
                               settings.sessionPersistence ? "bg-primary shadow-[0_0_15px_rgba(0,229,255,0.4)]" : "bg-white/5 border border-white/10"
                           )}>
                              <motion.div layout className={cn("w-5 h-5 rounded-full", settings.sessionPersistence ? "bg-black ml-auto" : "bg-slate-600 ml-0")} />
                           </div>
                        </div>
                      </div>
                   </section>
                </motion.div>
              )}

              {activeTab === 'blockchain' && (
                <motion.div 
                  key="blockchain"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                   <section className="space-y-8">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-success/10 rounded-xl text-success"><Database size={20} /></div>
                        <h4 className="text-xl font-bold tracking-tight">{t('Cloud Infrastructure Sync')}</h4>
                      </div>
                      <div className="p-10 border border-primary/20 rounded-[2.5rem] bg-primary/5 flex flex-col items-center text-center space-y-6">
                         <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary animate-pulse">
                            <RefreshCw size={40} />
                         </div>
                         <div className="space-y-2">
                            <h5 className="text-xl font-bold text-white">{t('Real-time Ledger Synchronization')}</h5>
                            <p className="text-slate-400 text-sm max-w-md mx-auto">{t('All your financial records are encrypted and synced with the Samiti central cloud server.')}</p>
                         </div>
                         <PremiumButton variant="outline" size="sm" className="px-10">
                            {t('Force Global Resync')}
                         </PremiumButton>
                      </div>
                   </section>
                </motion.div>
              )}

              {activeTab === 'peripheral' && (
                <motion.div 
                  key="peripheral"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                   <section className="space-y-8">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400"><Smartphone size={20} /></div>
                        <h4 className="text-xl font-bold tracking-tight">{t('Device & Notification Link')}</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div 
                            className="p-8 bg-black/40 rounded-[2rem] border border-white/5 space-y-4 cursor-pointer hover:border-primary/20 transition-all"
                            onClick={() => toggleSetting('desktopNotifications')}
                         >
                            <div className="flex justify-between items-start">
                                <div className="p-3 bg-white/5 rounded-xl w-fit"><Bell size={18} className="text-primary" /></div>
                                <div className={cn(
                                    "w-10 h-6 rounded-full flex items-center px-1 transition-all",
                                    settings.desktopNotifications ? "bg-primary" : "bg-white/10"
                                )}>
                                    <motion.div layout className="w-4 h-4 bg-black rounded-full" style={{ marginLeft: settings.desktopNotifications ? 'auto' : '0' }} />
                                </div>
                            </div>
                            <h6 className="font-bold text-white">{t('Desktop Notifications')}</h6>
                            <p className="text-xs text-slate-500">{t('Receive alerts for new loans and deposits on your workstation.')}</p>
                         </div>
                         <div 
                            className="p-8 bg-black/40 rounded-[2rem] border border-white/5 space-y-4 cursor-pointer hover:border-warning/20 transition-all"
                            onClick={() => toggleSetting('mobileBridge')}
                         >
                            <div className="flex justify-between items-start">
                                <div className="p-3 bg-white/5 rounded-xl w-fit"><CloudLightning size={18} className="text-warning" /></div>
                                <div className={cn(
                                    "w-10 h-6 rounded-full flex items-center px-1 transition-all",
                                    settings.mobileBridge ? "bg-warning" : "bg-white/10"
                                )}>
                                    <motion.div layout className="w-4 h-4 bg-black rounded-full" style={{ marginLeft: settings.mobileBridge ? 'auto' : '0' }} />
                                </div>
                            </div>
                            <h6 className="font-bold text-white">{t('Mobile App Bridge')}</h6>
                            <p className="text-xs text-slate-500">{t('Connect your mobile device to receive real-time Samiti updates.')}</p>
                         </div>
                      </div>
                   </section>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-16 pt-10 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-8">
               <div className="flex flex-col items-center sm:items-start space-y-4">
                 {lastSaved && (
                   <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center space-x-2 text-emerald-400"
                   >
                     <CheckCircle2 size={14} />
                     <span className="text-[10px] font-bold uppercase tracking-widest">Last Synced: {lastSaved}</span>
                   </motion.div>
                 )}
                 <div className="px-6 py-2 rounded-full bg-white/5 border border-white/5 flex items-center space-x-3">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Powered by <span className="text-primary">Divyanshu Pushpad</span></p>
                 </div>
               </div>
               <PremiumButton 
                onClick={handleSave}
                isLoading={isSaving}
                className="px-12 h-16 rounded-2xl shadow-primary/30 w-full sm:w-auto"
               >
                  {t('Save Preferences')}
               </PremiumButton>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </motion.div>
  )
}

export default Settings
