import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  CircleDollarSign, 
  FileText, 
  BarChart3, 
  Settings as SettingsIcon, 
  Menu,
  ChevronLeft,
  Database,
  LogOut,
  Bell,
  Languages,
  Clock,
  Search
} from 'lucide-react'
import { cn } from '../lib/utils'
import { useAuthStore } from '../store/authStore'

const MainLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [searchTerm, setSearchTerm] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut, user } = useAuthStore()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setSearchTerm(val)
    const params = new URLSearchParams(location.search)
    if (val) {
      params.set('q', val)
    } else {
      params.delete('q')
    }
    navigate({ search: params.toString() }, { replace: true })
  }

  const toggleLanguage = () => {
    const nextLng = i18n.language === 'en' ? 'hi' : 'en'
    i18n.changeLanguage(nextLng)
    localStorage.setItem('lng', nextLng)
    document.documentElement.lang = nextLng
  }

  useEffect(() => {
    document.documentElement.lang = i18n.language || 'en'
    // Sync search term with URL on load
    const params = new URLSearchParams(location.search)
    setSearchTerm(params.get('q') || '')
  }, [i18n.language, location.search])

  const navItems = [
    { name: t('Dashboard'), icon: LayoutDashboard, path: '/' },
    { name: t('Yearly Records'), icon: CalendarDays, path: '/yearly' },
    { name: t('Monthly Records'), icon: CircleDollarSign, path: '/monthly' },
    { name: t('Members'), icon: Users, path: '/members' },
    { name: t('Loans'), icon: FileText, path: '/loans' },
    { name: t('Migration'), icon: Database, path: '/migration' },
    { name: t('Reports'), icon: BarChart3, path: '/reports' },
    { name: t('Settings'), icon: SettingsIcon, path: '/settings' },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans selection:bg-primary/30">
      {/* Immersive Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[10%] left-[20%] w-[30%] h-[30%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[150px]" />
      </div>

      {/* Futuristic Floating Sidebar */}
      <aside className={cn(
        "fixed inset-y-4 left-4 z-50 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
        isSidebarOpen ? "w-72" : "w-24"
      )}>
        <div className="h-full bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex flex-col shadow-2xl relative overflow-hidden group/sidebar">
          {/* Sidebar Glow */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          
          {/* Sidebar Header */}
          <div className="p-8 flex flex-col items-center">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 border border-white/5 transition-all mx-auto"
            >
              {isSidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-2 py-6 overflow-y-auto custom-scrollbar relative z-10">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "group flex items-center p-4 rounded-2xl transition-all duration-300 relative",
                  location.pathname === item.path 
                    ? "bg-primary/10 text-primary" 
                    : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
                )}
              >
                {/* Active Indicator */}
                {location.pathname === item.path && (
                  <motion.div 
                    layoutId="activeNav"
                    className="absolute left-0 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_10px_rgba(0,229,255,0.8)]"
                  />
                )}
                
                <item.icon size={22} className={cn("transition-transform duration-300 group-hover:scale-110", !isSidebarOpen ? "mx-auto" : "mr-4")} />
                <AnimatePresence>
                  {isSidebarOpen && (
                    <motion.span 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="font-bold text-sm tracking-tight whitespace-nowrap"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-6 border-t border-white/5 space-y-4">
            <div className={cn("flex items-center p-3 rounded-2xl bg-white/5 border border-white/5", !isSidebarOpen && "justify-center")}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary/20 to-secondary/20 border border-white/10 flex items-center justify-center font-bold text-primary flex-shrink-0">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              {isSidebarOpen && (
                <div className="ml-4 overflow-hidden">
                  <p className="text-xs font-bold text-white truncate uppercase tracking-wider">{user?.email?.split('@')[0] || 'Admin'}</p>
                  <p className="text-[10px] text-slate-500 truncate font-bold">{user?.email || 'admin@samiti.com'}</p>
                </div>
              )}
            </div>
            <button 
              onClick={handleSignOut}
              className={cn(
                "w-full flex items-center p-4 rounded-2xl text-slate-500 hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all font-bold text-xs uppercase tracking-[0.2em]",
                !isSidebarOpen && "justify-center"
              )}
            >
              <LogOut size={20} className={isSidebarOpen ? "mr-4" : ""} />
              {isSidebarOpen && <span>{t('Sign Out')}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
        isSidebarOpen ? "ml-80" : "ml-32"
      )}>
        {/* Futuristic Top Navbar */}
        <header className="h-24 sticky top-0 z-40 px-10 flex items-center justify-between bg-background/50 backdrop-blur-md border-b border-white/5">
           <div className="relative group/search w-full max-w-xl">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/search:text-primary transition-colors" size={22} />
              <input 
                type="text" 
                value={searchTerm}
                onChange={handleSearch}
                placeholder={t('Global Search Across All Fields...')} 
                className="w-full pl-16 pr-8 py-4 bg-white/5 border border-white/5 rounded-3xl text-lg font-medium focus:ring-1 focus:ring-primary/30 outline-none transition-all focus:bg-white/10"
              />
           </div>

           <div className="flex items-center space-x-6">
              <button 
                onClick={toggleLanguage}
                className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 border border-white/5 transition-all flex items-center space-x-4 font-bold"
              >
                <Languages size={24} />
                <span className="text-sm tracking-widest">{i18n.language === 'en' ? 'HI' : 'EN'}</span>
              </button>
           </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 py-6 px-10 overflow-y-auto custom-scrollbar pb-20">
          <div className="max-w-[1600px] mx-auto w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 30, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30, scale: 0.98 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  )
}

export default MainLayout
