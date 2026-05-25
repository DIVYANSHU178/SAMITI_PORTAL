import React, { useState, useMemo, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Zap
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'

interface PremiumDatePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  align?: 'top' | 'bottom'
}

export const PremiumDatePicker: React.FC<PremiumDatePickerProps> = ({
  value,
  onChange,
  placeholder,
  className,
  align = 'bottom'
}) => {
  const { t, i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [viewDate, setViewDate] = useState(value ? new Date(value) : new Date())
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedDate = useMemo(() => {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }, [value])

  const daysInMonth = useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }, [viewDate])

  const firstDayOfMonth = useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    return new Date(year, month, 1).getDay()
  }, [viewDate])

  const monthName = useMemo(() => {
    return viewDate.toLocaleString(i18n.language, { month: 'long' })
  }, [viewDate, i18n.language])

  const prevMonth = (e: React.MouseEvent) => {
    e.stopPropagation()
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
  }

  const nextMonth = (e: React.MouseEvent) => {
    e.stopPropagation()
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
  }

  const handleDateSelect = (day: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day)
    const formatted = newDate.toISOString().split('T')[0]
    onChange(formatted)
    setIsOpen(false)
  }

  const calendarDays = useMemo(() => {
    const days = []
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }, [daysInMonth, firstDayOfMonth])

  const weekDays = i18n.language === 'hi' 
    ? ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  useEffect(() => {
    const updateCoords = () => {
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect()
            setCoords({
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height
            })
        }
    }

    if (isOpen) {
        updateCoords()
        window.addEventListener('scroll', updateCoords, true)
        window.addEventListener('resize', updateCoords)
    }

    const handleClickOutside = (event: MouseEvent) => {
      const portal = document.getElementById('datepicker-portal')
      if (containerRef.current && containerRef.current.contains(event.target as Node)) return
      if (portal && portal.contains(event.target as Node)) return
      setIsOpen(false)
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        window.removeEventListener('scroll', updateCoords, true)
        window.removeEventListener('resize', updateCoords)
    }
  }, [isOpen])

  const pickerContent = (
    <motion.div
      id="datepicker-portal"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        position: 'fixed',
        top: align === 'bottom' ? coords.top + coords.height + 5 : 'auto',
        bottom: align === 'top' ? (window.innerHeight - coords.top) + 5 : 'auto',
        left: Math.max(10, Math.min(coords.left, window.innerWidth - 350)),
        zIndex: 10000,
        width: '340px'
      }}
      className={cn(
        "bg-slate-950 border border-white/20 rounded-[2rem] shadow-[0_40px_80px_rgba(0,0,0,0.8)] overflow-hidden"
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent pointer-events-none" />
      
      <div className="p-5 flex items-center justify-between border-b border-white/10 relative z-10 bg-white/5">
        <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-xl text-slate-300 transition-all">
          <ChevronLeft size={20} />
        </button>
        
        <div className="text-center">
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">
            {viewDate.getFullYear()}
          </p>
          <h4 className="font-bold text-white text-lg">{monthName}</h4>
        </div>

        <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-xl text-slate-300 transition-all">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="p-5 relative z-10">
        <div className="grid grid-cols-7 gap-1 mb-4">
          {weekDays.map(day => (
            <div key={day} className="text-[10px] font-black text-slate-500 text-center uppercase tracking-widest">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, idx) => {
            const isToday = day && 
              new Date().getDate() === day && 
              new Date().getMonth() === viewDate.getMonth() && 
              new Date().getFullYear() === viewDate.getFullYear();
            
            const isSelected = day && 
              selectedDate && 
              selectedDate.getDate() === day && 
              selectedDate.getMonth() === viewDate.getMonth() && 
              selectedDate.getFullYear() === viewDate.getFullYear();

            return (
              <div key={idx} className="aspect-square flex items-center justify-center">
                {day ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDateSelect(day);
                    }}
                    className={cn(
                      "w-10 h-10 rounded-xl text-sm font-bold transition-all relative",
                      isSelected 
                        ? "bg-primary text-black shadow-lg shadow-primary/40" 
                        : isToday
                          ? "bg-white/10 text-primary border border-primary/40"
                          : "text-slate-400 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <span className="relative z-10">{day}</span>
                    {isToday && !isSelected && (
                      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                    )}
                  </button>
                ) : (
                  <div className="w-10 h-10" />
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="p-4 bg-black/40 border-t border-white/10 flex items-center justify-between">
        <div className="flex space-x-4">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              const today = new Date().toISOString().split('T')[0]
              onChange(today)
              setIsOpen(false)
            }}
            className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-white transition-colors"
          >
            {t('Today')}
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onChange('')
              setIsOpen(false)
            }}
            className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-white transition-colors"
          >
            {t('Clear')}
          </button>
        </div>
        <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
          <Zap size={10} className="text-primary fill-current" />
          <span>{t('Active')}</span>
        </div>
      </div>
    </motion.div>
  )

  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalRoot(document.getElementById('datepicker-root'));
  }, []);

  return (
    <div className={cn("relative w-full", className)} ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full pl-12 pr-6 py-4 bg-black/60 border border-white/10 rounded-2xl cursor-pointer group transition-all min-h-[60px] flex items-center relative",
          isOpen ? "ring-2 ring-primary/40 border-primary/50" : "hover:border-white/20"
        )}
      >
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-primary transition-colors">
          <CalendarIcon size={18} />
        </div>
        <span className={cn(
          "font-bold transition-all truncate",
          value ? "text-white" : "text-slate-600"
        )}>
          {value ? new Date(value).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' }) : placeholder || t('Select Date')}
        </span>
      </div>

      <AnimatePresence>
        {isOpen && portalRoot && createPortal(pickerContent, portalRoot)}
      </AnimatePresence>
    </div>
  )
}
