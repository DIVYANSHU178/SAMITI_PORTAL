import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Calendar, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'

interface YearSelectorProps {
  selectedYear: string
  onYearChange: (year: string) => void
  years?: string[]
  className?: string
}

export const YearSelector: React.FC<YearSelectorProps> = ({ 
  selectedYear, 
  onYearChange, 
  years = ['FY 2025-2026', 'FY 2024-2025', 'FY 2023-2024'],
  className 
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useTranslation()
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  return (
    <div className={cn("relative z-[999]", className)} ref={containerRef} onMouseMove={handleMouseMove}>
      <motion.button
        whileHover={{ scale: 1.02, y: -1 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center space-x-4 px-6 py-3 bg-slate-900/60 border border-white/10 rounded-2xl hover:bg-slate-800/80 transition-all group backdrop-blur-3xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-white/5 hover:ring-primary/40"
      >
        {/* Animated Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        
        {/* Spotlight Effect */}
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle 100px at ${mousePosition.x}px ${mousePosition.y}px, rgba(0,229,255,0.2), transparent)`,
          }}
        />

        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-2 bg-primary/10 rounded-xl text-primary group-hover:bg-primary/20 group-hover:rotate-12 transition-all duration-700 shadow-[inset_0_0_20px_rgba(0,229,255,0.1)] border border-primary/20">
            <Calendar size={18} />
          </div>
        </div>

        <div className="text-left relative z-10">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none mb-1.5 group-hover:text-slate-400 transition-colors">{t('Accounting Period')}</p>
          <p className="font-bold text-lg text-white tracking-tighter group-hover:text-glow transition-all">{selectedYear}</p>
        </div>

        <div className="pl-4 border-l border-white/10 ml-2 group-hover:border-primary/30 transition-colors">
          <div className={cn(
            "p-1.5 rounded-full transition-all duration-700",
            isOpen ? "bg-primary/20" : "bg-white/5 group-hover:bg-white/10"
          )}>
            <ChevronDown 
              size={16} 
              className={cn("text-slate-500 transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]", isOpen && "rotate-180 text-primary")} 
            />
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md" 
              onClick={() => setIsOpen(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9, filter: 'blur(20px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 30, scale: 0.9, filter: 'blur(20px)' }}
              transition={{ 
                type: 'spring',
                stiffness: 400,
                damping: 30,
                mass: 0.8
              }}
              className="absolute top-full left-0 right-0 mt-8 p-6 bg-slate-900/95 backdrop-blur-3xl border border-white/10 rounded-[4rem] shadow-[0_50px_100px_rgba(0,0,0,0.8)] z-50 overflow-hidden ring-1 ring-white/10"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-secondary/5 pointer-events-none" />
              
              <div className="relative z-10 space-y-3">
                {years.map((year, idx) => (
                  <motion.button
                    key={year}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.08, ease: "easeOut" }}
                    onClick={() => {
                      onYearChange(year)
                      setIsOpen(false)
                    }}
                    className={cn(
                      "w-full flex items-center px-8 py-6 rounded-[2.5rem] text-lg font-bold transition-all text-left group/item relative overflow-hidden",
                      selectedYear === year 
                        ? "bg-primary text-black shadow-[0_15px_30px_rgba(0,229,255,0.3)] scale-[1.02]" 
                        : "text-slate-400 hover:text-white hover:bg-white/5 hover:translate-x-2"
                    )}
                  >
                    <span className="relative z-10 tracking-tight">{year}</span>
                    {selectedYear === year ? (
                      <motion.div 
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="ml-auto relative z-10 p-2 bg-black/10 rounded-full"
                      >
                        <Check size={18} />
                      </motion.div>
                    ) : (
                      <div className="ml-auto w-3 h-3 bg-slate-800 rounded-full group-hover/item:bg-primary/50 group-hover/item:scale-125 group-hover/item:shadow-[0_0_15px_rgba(0,229,255,0.5)] transition-all duration-500" />
                    )}
                    
                    {selectedYear !== year && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity" />
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Decorative Glows */}
              <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-primary/20 rounded-full blur-[80px] animate-pulse" />
              <div className="absolute -top-20 -left-20 w-60 h-60 bg-secondary/10 rounded-full blur-[80px]" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
