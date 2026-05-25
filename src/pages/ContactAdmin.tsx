import React from 'react'
import { Mail, Phone, MapPin, ChevronLeft, ShieldCheck, Globe } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const ContactAdmin: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-4">
      {/* Background Animated Shapes */}
      <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-2xl w-full space-y-8">
        <Link to="/login" className="inline-flex items-center text-slate-500 hover:text-white transition-colors font-bold text-sm">
          <ChevronLeft size={20} className="mr-1" /> {t('Back to Login')}
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8 md:p-16 shadow-2xl space-y-12">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={40} />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">{t('Contact Administrator')}</h1>
            <p className="text-slate-400 max-w-md mx-auto">
              {t('Contact Admin Desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-slate-800/50 rounded-3xl border border-slate-700/50 space-y-4">
              <div className="w-10 h-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
                <Mail size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t('Email Support')}</p>
                <p className="text-lg font-bold text-slate-200 mt-1">pushpad.vijendra@gmail.com</p>
              </div>
            </div>

            <div className="p-6 bg-slate-800/50 rounded-3xl border border-slate-700/50 space-y-4">
              <div className="w-10 h-10 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t('Phone / WhatsApp')}</p>
                <p className="text-lg font-bold text-slate-200 mt-1">+91 98260 XXXXX</p>
              </div>
            </div>

            <div className="p-6 bg-slate-800/50 rounded-3xl border border-slate-700/50 space-y-4">
              <div className="w-10 h-10 bg-orange-500/10 text-orange-500 rounded-xl flex items-center justify-center">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t('Office Location')}</p>
                <p className="text-lg font-bold text-slate-200 mt-1">{t('Samiti Location')}</p>
              </div>
            </div>

            <div className="p-6 bg-slate-800/50 rounded-3xl border border-slate-700/50 space-y-4">
              <div className="w-10 h-10 bg-blue-400/10 text-blue-400 rounded-xl flex items-center justify-center">
                <Globe size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t('System Version')}</p>
                <p className="text-lg font-bold text-slate-200 mt-1">v1.0.4 ({t('Stable')})</p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center">
             <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{t('Samiti Name')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactAdmin
