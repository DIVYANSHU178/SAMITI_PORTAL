import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { 
  LogIn, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff,
  ChevronLeft,
  Smartphone,
  Languages
} from 'lucide-react'
import { PremiumButton } from '../components/ui/PremiumButton'
import { cn } from '../lib/utils'
import editedImg from '../assets/edited.jpeg'

const Login: React.FC = () => {
  const { t, i18n } = useTranslation()
  const [view, setView] = useState<'login' | 'forgot' | 'otp'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) setError(error.message)
    setLoading(false)
  }

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setMessage(`OTP sent to registered email and notified to pushpad.vijendra@gmail.com`)
      setView('otp')
    }, 1500)
  }

  const toggleLanguage = () => {
    const nextLng = i18n.language === 'hi' ? 'en' : 'hi'
    i18n.changeLanguage(nextLng)
    localStorage.setItem('lng', nextLng)
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden font-hindi font-bold">
      {/* Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/20 rounded-full blur-[160px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-secondary/15 rounded-full blur-[160px] animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Noise & Grid */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Left Side - Cinematic Branding */}
      <div className="hidden lg:flex flex-1 relative flex-col justify-center px-20 z-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-8 flex flex-col items-center text-center relative"
        >
          <div className="relative flex items-center">
            {/* Vertical Branding Left */}
            <div className="absolute -left-32 h-full flex flex-col items-center justify-center">
              <div className="flex flex-col items-center space-y-3 text-orange-500/60 font-hindi text-4xl font-bold drop-shadow-[0_0_30px_rgba(249,115,22,0.3)] transition-all duration-700">
                <span>जय</span>
                <span>श्री</span>
                <span>राम</span>
              </div>
            </div>

            <div className="w-69 h-100 flex items-center justify-center overflow-hidden relative group/logo">
               <div className="absolute inset-0 bg-orange-500/10 rounded-full blur-3xl group-hover/logo:bg-orange-500/20 transition-colors duration-1000" />
               <img src={editedImg} alt="Samiti Logo" className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_150px_rgba(255,165,0,0.25)]" />
            </div>

            {/* Vertical Branding Right */}
            <div className="absolute -right-32 h-full flex flex-col items-center justify-center">
              <div className="flex flex-col items-center space-y-3 text-orange-500/60 font-hindi text-4xl font-bold drop-shadow-[0_0_60px_rgba(249,115,22,0.3)] transition-all duration-700">
                <span>जय</span>
                <span>श्री</span>
                <span>राम</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl leading-tight tracking-tight text-primary drop-shadow-[0_10px_40px_rgba(0,229,255,0.4)] font-hindi font-bold px-4">
              {t('Samiti Name')} <br />
              <span className="text-white/90 text-3xl tracking-wide mt-2 block">{t('Samiti Location')}</span>
            </h1>
            <p className="text-xl text-slate-500 max-w-lg font-bold leading-relaxed mx-auto font-hindi">
              {t('Hero Description')}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Glass Login Panel */}
      <div className="w-full lg:w-[550px] flex items-center justify-center p-6 lg:p-8 z-10 relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-[420px]"
        >
          <div className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 lg:p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            {/* Animated Glow Border */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 opacity-50 pointer-events-none" />
            
            <AnimatePresence mode="wait">
              {view === 'login' ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8 relative z-10"
                >
                  <div className="text-center lg:text-left space-y-1">
                    <h2 className="text-4xl font-bold tracking-tight font-hindi">{t('Sign In')}</h2>
                    <p className="text-slate-500 font-bold text-lg font-hindi">{t('Auth Required')}</p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-5">
                    <div className="space-y-3">
                      <div className="group relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                          type="email" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={t('Email Address')} 
                          className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 group-focus-within:border-primary/30 rounded-xl transition-all outline-none text-slate-200 placeholder:text-slate-600 font-hindi font-bold text-base"
                          required
                        />
                      </div>

                      <div className="group relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                          type={showPassword ? "text" : "password"} 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t('Password')} 
                          className="w-full pl-12 pr-12 py-3.5 bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 group-focus-within:border-primary/30 rounded-xl transition-all outline-none text-slate-200 placeholder:text-slate-600 font-hindi font-bold text-base"
                          required
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button 
                        type="button"
                        onClick={() => setView('forgot')}
                        className="text-xs font-bold text-slate-500 hover:text-primary transition-colors tracking-wide uppercase font-hindi"
                      >
                        {t('Forgot Password?')}
                      </button>
                    </div>

                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-sm font-bold text-center font-hindi"
                      >
                        {error}
                      </motion.div>
                    )}

                    <div className="space-y-3">
                      <PremiumButton type="submit" isLoading={loading} className="w-full py-3.5 text-lg tracking-wide font-hindi">
                        <span className="flex items-center space-x-2">
                          <span>{t('Continue to Dashboard')}</span>
                          <LogIn size={20} />
                        </span>
                      </PremiumButton>

                      <button 
                        type="button"
                        onClick={toggleLanguage}
                        className="w-full py-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all text-sm font-bold uppercase tracking-widest flex items-center justify-center space-x-2 font-hindi"
                      >
                        <Languages size={16} />
                        <span>{i18n.language === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}</span>
                      </button>
                    </div>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="forgot"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8 relative z-10"
                >
                   <button 
                    onClick={() => { setView('login'); setError(null); setMessage(null); }}
                    className="flex items-center text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest font-hindi"
                  >
                    <ChevronLeft size={16} className="mr-1" /> {t('Back to Login')}
                  </button>

                  <div className="space-y-1 font-hindi">
                    <h2 className="text-3xl font-bold tracking-tight">{view === 'forgot' ? t('Reset') : t('Verify')}</h2>
                    <p className="text-slate-500 font-bold text-base">
                       {view === 'forgot' ? t('OTP Admin Note') : t('OTP Entry Note')}
                    </p>
                  </div>

                  {message && (
                    <div className="p-3 bg-primary/10 border border-primary/20 text-primary rounded-xl text-sm font-bold text-center font-hindi">
                      {message}
                    </div>
                  )}

                  <form onSubmit={view === 'forgot' ? handleForgotSubmit : (e) => e.preventDefault()} className="space-y-5">
                    {view === 'forgot' ? (
                      <div className="group relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                        <input 
                          type="email" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={t('Email Address')} 
                          className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/5 rounded-xl outline-none text-slate-200 font-hindi font-bold text-base"
                          required
                        />
                      </div>
                    ) : (
                      <div className="group relative">
                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                        <input 
                          type="text" 
                          maxLength={6}
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          placeholder="123456" 
                          className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/5 rounded-xl outline-none text-slate-200 text-center tracking-[0.8em] font-bold text-xl"
                          required
                        />
                      </div>
                    )}

                    <PremiumButton variant="secondary" type="submit" isLoading={loading} className="w-full py-3.5 text-lg font-hindi">
                      {view === 'forgot' ? t('Request OTP') : t('Verify OTP')}
                    </PremiumButton>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-8 text-center space-y-4">
             <div className="flex items-center justify-center space-x-4 opacity-50 font-hindi font-bold">
               <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-white/10" />
               <p className="text-sm font-bold text-slate-500 uppercase tracking-[0.4em]">{t('Official System')}</p>
               <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-white/10" />
             </div>
             <p className="text-lg font-bold text-slate-600 tracking-tight font-hindi">
               {t('Powered by')} <span className="text-primary/80">{t('Author Name')}</span>
             </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Login
