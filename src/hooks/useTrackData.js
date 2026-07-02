// src/hooks/useTrackData.js
import { useState, useEffect } from 'react'

export function useTrackData(trackId) {
  const [data, setData] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/data/${trackId}.json`)
        if (response.ok) {
          const json = await response.json()
          setData(json)
        } else {
          console.warn(`Track file not found: /data/${trackId}.json — using demo`)
          setData(generateDemoTrack())
        }
      } catch (err) {
        console.warn('Loading demo track:', err)
        setData(generateDemoTrack())
      }
    }
    load()
  }, [trackId])

  return data
}

function generateDemoTrack() {
  const points = []
  const numPoints = 400

  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * Math.PI * 2

    // Monza-ish shape: long straights with chicanes
    const x = (
      Math.sin(t) * 35 +
      Math.sin(t * 2) * 15 +
      Math.sin(t * 3) * 5
    )
    const y = (
      Math.cos(t) * 20 +
      Math.cos(t * 2) * 10 +
      Math.cos(t * 4) * 3
    )
    // Gentle elevation changes
    const z = (
      Math.sin(t * 2) * 1.5 +
      Math.sin(t * 5) * 0.4 +
      Math.cos(t * 3) * 0.8
    )

    points.push([x, y, z])
  }

  return {
    name: 'Demo Circuit',
    points: points,
    numPoints: points.length,
    gpsMapping: null,
  }
}