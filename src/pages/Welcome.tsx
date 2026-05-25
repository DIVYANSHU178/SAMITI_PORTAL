import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Sparkles, ShieldCheck, Zap, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const Welcome: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/')
    }, 4000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden font-display">
      {/* Immersive Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,229,255,0.05)_0%,transparent_70%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-center space-y-12"
      >
        <div className="flex justify-center mb-8">
           <motion.div
             initial={{ rotate: -20, scale: 0 }}
             animate={{ rotate: 0, scale: 1 }}
             transition={{ delay: 0.5, type: 'spring' }}
             className="p-8 bg-gradient-to-tr from-primary to-secondary rounded-[3rem] shadow-[0_20px_50px_rgba(0,229,255,0.3)] relative group"
           >
              <ShieldCheck size={80} className="text-white group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute -top-4 -right-4 bg-white p-3 rounded-2xl shadow-xl text-primary animate-bounce">
                <Sparkles size={24} />
              </div>
           </motion.div>
        </div>

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex items-center justify-center space-x-3 text-primary"
          >
            <Zap size={18} className="fill-current" />
            <span className="text-[14px] font-black uppercase tracking-[0.6em]">{t('Authentication Successful')}</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="text-7xl md:text-9xl font-black tracking-tighter text-white"
          >
            Welcome, <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-white to-secondary animate-gradient-x">
              Vijendra Pushpad
            </span>
          </motion.h1>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="flex flex-col items-center space-y-6"
        >
          <p className="text-slate-400 text-xl font-bold tracking-tight">Initializing your secure workspace...</p>
          <div className="w-64 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-full h-full bg-gradient-to-r from-transparent via-primary to-transparent"
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * 100 + '%', 
              y: Math.random() * 100 + '%',
              opacity: 0 
            }}
            animate={{ 
              y: [null, '-20px', '20px'],
              opacity: [0, 0.5, 0]
            }}
            transition={{ 
              duration: 3 + Math.random() * 5, 
              repeat: Infinity,
              delay: Math.random() * 5
            }}
            className="absolute w-1 h-1 bg-primary rounded-full"
          />
        ))}
      </div>
    </div>
  )
}

export default Welcome
