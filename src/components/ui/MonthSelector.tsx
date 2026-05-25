import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { cn } from '../../lib/utils'

interface MonthSelectorProps {
  currentMonth: string
  onPrev: () => void
  onNext: () => void
  className?: string
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({
  currentMonth,
  onPrev,
  onNext,
  className
}) => {
  return (
    <div className={cn("flex items-center bg-slate-900/60 p-1.5 rounded-2xl border border-white/10 backdrop-blur-3xl shadow-[0_10px_30px_rgba(0,0,0,0.4)] ring-1 ring-white/5", className)}>
      <motion.button 
        whileHover={{ scale: 1.1, x: -1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onPrev} 
        className="p-2.5 bg-white/5 hover:bg-primary/20 rounded-xl transition-all text-slate-500 hover:text-primary border border-transparent hover:border-primary/20 shadow-inner"
      >
        <ChevronLeft size={20} />
      </motion.button>
      
      <div className="px-6 flex items-center min-w-[200px] justify-center text-white">
        <div className="relative mr-4">
            <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full animate-pulse" />
            <div className="relative p-2 bg-primary/10 rounded-lg text-primary border border-primary/20">
                <Calendar size={16} />
            </div>
        </div>
        
        <div className="flex flex-col items-start">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none mb-1">Operational Cycle</span>
            <AnimatePresence mode="wait">
                <motion.span
                    key={currentMonth}
                    initial={{ opacity: 0, y: 5, filter: 'blur(5px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -5, filter: 'blur(5px)' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="font-bold text-lg tracking-tighter text-glow"
                >
                    {currentMonth}
                </motion.span>
            </AnimatePresence>
        </div>
      </div>

      <motion.button 
        whileHover={{ scale: 1.1, x: 1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onNext} 
        className="p-2.5 bg-white/5 hover:bg-primary/20 rounded-xl transition-all text-slate-500 hover:text-primary border border-transparent hover:border-primary/20 shadow-inner"
      >
        <ChevronRight size={20} />
      </motion.button>
    </div>
  )
}
