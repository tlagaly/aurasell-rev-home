import { animate } from 'motion'
import { useEffect, useRef, useState } from 'react'

/** Counts between values when "today" changes, so movement reads as movement. */
export function useAnimatedNumber(value: number, duration = 0.42): number {
  const [display, setDisplay] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const controls = animate(from.current, value, {
      duration,
      ease: [0.2, 0, 0, 1],
      onUpdate: (v) => setDisplay(v),
    })
    from.current = value
    return () => controls.stop()
  }, [value, duration])
  return display
}
