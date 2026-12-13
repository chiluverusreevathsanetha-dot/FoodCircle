import { useEffect, useRef, useState } from 'react'

/**
 * Observes when a DOM element enters the viewport for gentle entrance animations.
 */
export function useInView(options = { threshold: 0.15 }) {
  const ref = useRef(null)
  const threshold = options?.threshold ?? 0.15
  const [isInView, setIsInView] = useState(() => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true
    }
    if (typeof IntersectionObserver === 'undefined') return true
    return false
  })

  useEffect(() => {
    if (isInView) return undefined
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [isInView, threshold])

  return [ref, isInView]
}
