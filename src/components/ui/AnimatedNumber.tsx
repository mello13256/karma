import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { formatSigned } from '@/lib/format'

/** Número que "rola" até ao novo valor. */
export function AnimatedNumber({ value, signed = false, className }: { value: number; signed?: boolean; className?: string }) {
  const reduce = useReducedMotion()
  const spring = useSpring(value, { stiffness: 90, damping: 20, mass: 0.8 })
  const text = useTransform(spring, (v) => {
    const rounded = Math.round(v)
    return signed ? formatSigned(rounded) : String(rounded)
  })

  useEffect(() => {
    if (reduce) spring.jump(value)
    else spring.set(value)
  }, [value, reduce, spring])

  return <motion.span className={className}>{text}</motion.span>
}
