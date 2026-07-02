// src/hooks/useLiveData.js
import { useState, useEffect, useRef, useCallback } from 'react'
import { DRIVER_INFO, TEAM_COLORS } from '../utils/constants'

const OPENF1_BASE = 'https://api.openf1.org/v1'

export function useLiveData(trackData) {
  const [carPositions, setCarPositions] = useState({})
  const [timing, setTiming] = useState({})
  const [stints, setStints] = useState({})
  const [sessionInfo, setSessionInfo] = useState(null)
  const [connectionStatus, setConnectionStatus] = useState('offline')

  useEffect(() => {
    // If trackData is null, we're in replay mode — don't start anything
    if (!trackData) {
      // Run simulation fallback
      setConnectionStatus('simulating')
      const driverNumbers = Object.keys(DRIVER_INFO)
      const startOffsets = {}
      const speeds = {}
      driverNumbers.forEach((num, i) => {
        startOffsets[num] = i / driverNumbers.length
        speeds[num] = 0.018 + (Math.random() * 0.004) - 0.002
      })

      const interval = setInterval(() => {
        const now = Date.now() / 1000
        const updated = {}
        driverNumbers.forEach((num) => {
          const info = DRIVER_INFO[num]
          const t = (startOffsets[num] + now * speeds[num]) % 1
          updated[num] = {
            trackT: t,
            team: info.team,
            abbreviation: info.abbr,
            name: info.name,
            speed: 180 + Math.sin(t * Math.PI * 6) * 80 + Math.random() * 20,
            timestamp: Date.now(),
          }
        })
        setCarPositions(updated)
      }, 80)

      return () => clearInterval(interval)
    }

    // TODO: Real OpenF1 polling when live
    // For now just show offline status
    setConnectionStatus('offline')
  }, [trackData])

  return {
    carPositions,
    timing,
    stints,
    sessionInfo,
    isLive: false,
    connectionStatus,
    replayState: null,
    controls: null,
  }
}