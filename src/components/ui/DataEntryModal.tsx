import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, User, Hash, IndianRupee, Calendar } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PremiumButton } from './PremiumButton'
import { SpotlightCard } from './SpotlightCard'
import { PremiumDatePicker } from './PremiumDatePicker'
import { cn } from '../../lib/utils'

interface Field {
  name: string
  label: string
  type: 'text' | 'number' | 'date'
  icon: any
}

interface DataEntryModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: any) => void
  title: string
  fields: Field[]
  initialData?: any
}

export const DataEntryModal: React.FC<DataEntryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  title,
  fields,
  initialData = {}
}) => {
  const { t } = useTranslation()
  const [formData, setFormData] = useState<any>(initialData)

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData)
    }
  }, [isOpen, initialData])

  const handleChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-2xl z-10"
          >
            <SpotlightCard className="bg-slate-900/90 border-white/10 shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-white tracking-tight">{title}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{t('Enter precise financial data')}</p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {fields.map((field) => (
                    <div key={field.name} className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                        {field.label}
                      </label>
                      <div className="relative group">
                        {field.type === 'date' ? (
                          <PremiumDatePicker 
                            value={formData[field.name] || ''}
                            onChange={(value) => handleChange(field.name, value)}
                            placeholder={field.label}
                            align="top"
                          />
                        ) : (
                          <>
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">
                              <field.icon size={18} />
                            </div>
                            <input
                              type={field.type}
                              value={formData[field.name] || ''}
                              onChange={(e) => handleChange(field.name, field.type === 'number' ? Number(e.target.value) : e.target.value)}
                              className="w-full pl-12 pr-6 py-4 bg-black/40 border border-white/5 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-white font-bold transition-all placeholder:text-slate-600 placeholder:font-medium group-hover:border-white/10"
                              placeholder={field.label}
                            />
                            <div className="absolute inset-0 rounded-2xl bg-primary/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity blur-xl" />
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-8 border-t border-white/5 flex gap-4">
                  <PremiumButton 
                    type="button" 
                    variant="outline" 
                    onClick={onClose} 
                    className="flex-1 py-4 rounded-2xl border-white/5 bg-white/5"
                  >
                    {t('Cancel')}
                  </PremiumButton>
                  <PremiumButton 
                    type="submit" 
                    className="flex-2 py-4 rounded-2xl shadow-primary/20"
                  >
                    <Save size={18} className="mr-3" />
                    {t('Save Entry')}
                  </PremiumButton>
                </div>
              </form>
            </SpotlightCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
