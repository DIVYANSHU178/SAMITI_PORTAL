import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hoverGlow?: boolean
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, hoverGlow = true }) => {
  return (
    <motion.div
      whileHover={hoverGlow ? { y: -5, transition: { duration: 0.2 } } : {}}
      className={cn(
        "relative overflow-hidden rounded-[2rem] bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl transition-all duration-300",
        hoverGlow && "hover:bg-white/[0.08] hover:border-white/20 hover:shadow-primary/5",
        className
      )}
    >
      {hoverGlow && (
        <div className="absolute -inset-px bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}
