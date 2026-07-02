import { useRef, useEffect } from 'react'

export function useInterpolation(trackT) {
  const current = useRef(trackT || 0)
  const target = useRef(trackT || 0)

  useEffect(() => {
    target.current = trackT || 0
  }, [trackT])

  // Returns a ref that gets updated by the calling component's useFrame
  return { current, target }
}