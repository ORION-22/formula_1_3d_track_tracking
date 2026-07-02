// src/hooks/useReplayData.js
import { useState, useEffect, useRef, useCallback } from 'react'
import { DRIVER_INFO, TEAM_COLORS } from '../utils/constants'

export function useReplayData(replayFile, trackData) {
  const [carPositions, setCarPositions] = useState({})
  const [timing, setTiming] = useState({})
  const [stints, setStints] = useState({})
  const [sessionInfo, setSessionInfo] = useState(null)
  const [replayState, setReplayState] = useState({
    isPlaying: false,
    speed: 1,         
    currentTime: 0,   
    totalDuration: 0, 
    currentLap: 0,
    totalLaps: 0,
    progress: 0,      
  })

  const dataRef = useRef(null)
  const locationIndexRef = useRef(0)
  const animFrameRef = useRef(null)
  const lastFrameTime = useRef(null)
  const raceStartTime = useRef(null)

  // Load replay data
  useEffect(() => {
    if (!replayFile) return

    async function loadReplay() {
      try {
        const res = await fetch(`/data/replays/${replayFile}`)
        if (!res.ok) {
          console.warn('Replay file not found:', replayFile)
          return
        }
        const data = await res.json()

        // --- NEW: Dynamic Origin Calculation ---
        // Calculate the exact center of the race telemetry to align with the track perfectly
        let sumX = 0, sumY = 0, count = 0;
        if (data.location) {
          data.location.forEach(loc => {
            if (loc.x && loc.y && loc.x !== 0 && loc.y !== 0) {
              sumX += loc.x;
              sumY += loc.y;
              count++;
            }
          });
        }
        data.origin = count > 0 ? { x: sumX / count, y: sumY / count } : null;
        // ---------------------------------------

        dataRef.current = data

        // Parse session info
        setSessionInfo({
          name: data.session?.session_name || 'Race',
          circuit: data.session?.circuit_short_name || 'Unknown',
          country: data.session?.country_name || '',
          year: data.session?.year || 2024,
        })

        // Sort location data by timestamp
        if (data.location) {
          data.location.sort((a, b) => new Date(a.date) - new Date(b.date))
        }

        // Calculate total duration
        if (data.location && data.location.length > 1) {
          const startTime = new Date(data.location[0].date).getTime()
          const endTime = new Date(data.location[data.location.length - 1].date).getTime()
          raceStartTime.current = startTime

          const duration = (endTime - startTime) / 1000 
          setReplayState(prev => ({
            ...prev,
            totalDuration: duration,
            totalLaps: data.laps ? Math.max(...data.laps.map(l => l.lap_number || 0)) : 0,
          }))
        }

        // Process stints (tires)
        if (data.stints) {
          const stintMap = {}
          data.stints.forEach(s => {
            if (!stintMap[s.driver_number] || s.stint_number > stintMap[s.driver_number].stint_number) {
              stintMap[s.driver_number] = s
            }
          })
          setStints(stintMap)
        }

        // Process initial driver info
        if (data.drivers) {
          const initialPositions = {}
          data.drivers.forEach(d => {
            const num = d.driver_number
            initialPositions[num] = {
              trackT: 0,
              team: d.team_name || DRIVER_INFO[num]?.team || 'Unknown',
              abbreviation: d.name_acronym || DRIVER_INFO[num]?.abbr || `D${num}`,
              name: `${d.first_name} ${d.last_name}`,
              speed: 0,
              timestamp: null,
            }
          })
          setCarPositions(initialPositions)
        }

      } catch (err) {
        console.error('Failed to load replay:', err)
      }
    }

    loadReplay()
  }, [replayFile])

  // Animation loop for replay playback
  useEffect(() => {
    if (!replayState.isPlaying || !dataRef.current) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      return
    }

    const locations = dataRef.current.location
    if (!locations || locations.length === 0) return

    function tick(frameTime) {
      if (!lastFrameTime.current) {
        lastFrameTime.current = frameTime
        animFrameRef.current = requestAnimationFrame(tick)
        return
      }

      const deltaMs = frameTime - lastFrameTime.current
      lastFrameTime.current = frameTime

      // Advance replay time
      const deltaSeconds = deltaMs / 1000;
      let activeTime; 

      setReplayState(prev => {
        activeTime = prev.currentTime + (deltaSeconds * prev.speed);
        const progress = Math.min(activeTime / prev.totalDuration, 1)
        if (progress >= 1) return { ...prev, isPlaying: false, progress: 1, currentTime: prev.totalDuration }
        return { ...prev, currentTime: activeTime, progress }
      })

      const currentAbsoluteTime = raceStartTime.current + (activeTime * 1000)

      // Wider 10-second lookback window to protect against API dropouts
      const windowStart = currentAbsoluteTime - 10000 
      const windowEnd = currentAbsoluteTime + 500

      const newPositions = {}
      let searchIdx = locationIndexRef.current

      while (searchIdx < locations.length) {
        const locTime = new Date(locations[searchIdx].date).getTime()
        if (locTime > windowEnd) break
        if (locTime >= windowStart && locTime <= windowEnd) {
          const loc = locations[searchIdx]
          const num = loc.driver_number

          if (!newPositions[num] || locTime > new Date(newPositions[num]._rawDate).getTime()) {
            newPositions[num] = {
              rawX: loc.x,
              rawY: loc.y,
              _rawDate: loc.date,
              speed: loc.speed || 0,
            }
          }
        }
        searchIdx++
      }

      locationIndexRef.current = Math.max(0, searchIdx - 500)

      // Update car positions safely
      if (Object.keys(newPositions).length > 0) {
        setCarPositions(prev => {
          const updated = { ...prev }
Object.entries(newPositions).forEach(([num, pos]) => {
            const t = mapXYToTrackT(pos.rawX, pos.rawY, trackData)
            updated[num] = {
              ...updated[num],
              // SAFETY NET: Only update the track position if 't' is valid!
              trackT: t !== null ? t : (updated[num].trackT || 0),
              speed: pos.speed,
              timestamp: pos._rawDate,
            }
          })
          return updated
        })
      }

      animFrameRef.current = requestAnimationFrame(tick)
    }

    animFrameRef.current = requestAnimationFrame(tick)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      lastFrameTime.current = null
    }
  }, [replayState.isPlaying, replayState.speed, trackData])

  // Controls
  const play = useCallback(() => setReplayState(prev => ({ ...prev, isPlaying: true })), [])
  const pause = useCallback(() => setReplayState(prev => ({ ...prev, isPlaying: false })), [])
  const setSpeed = useCallback((speed) => setReplayState(prev => ({ ...prev, speed })), [])
  const restart = useCallback(() => {
    locationIndexRef.current = 0
    lastFrameTime.current = null
    setReplayState(prev => ({ ...prev, currentTime: 0, progress: 0, isPlaying: true }))
  }, [])

  const seekTo = useCallback((progress) => {
    const data = dataRef.current
    if (!data || !data.location) return

    const newTime = progress * replayState.totalDuration
    const targetAbsoluteTime = raceStartTime.current + (newTime * 1000)

    let low = 0, high = data.location.length - 1
    while (low < high) {
      const mid = Math.floor((low + high) / 2)
      const midTime = new Date(data.location[mid].date).getTime()
      if (midTime < targetAbsoluteTime) low = mid + 1; else high = mid;
    }
    locationIndexRef.current = Math.max(0, low - 100)

    setReplayState(prev => ({ ...prev, currentTime: newTime, progress: progress }))
  }, [replayState.totalDuration])

  return {
    carPositions, timing, stints, sessionInfo,
    isLive: false, connectionStatus: 'replay', replayState,
    controls: { play, pause, setSpeed, seekTo, restart },
  }
}

function mapXYToTrackT(rawX, rawY, trackData) {
  // 1. If F1 telemetry returns exactly 0,0, ignore it so cars stay where they are!
  if (rawX === 0 && rawY === 0) return null

  // 2. Check if the track exists
  if (!trackData || !trackData.points || rawX == null || rawY == null) return null

  const scale = trackData.gpsMapping?.scale || 0.1
  const centerX = trackData.gpsMapping?.centerX || 0
  const centerY = trackData.gpsMapping?.centerY || 0

  const x = (rawX - centerX) * scale
  const y = (rawY - centerY) * scale

  let minDist = Infinity
  let nearestIdx = 0

  for (let i = 0; i < trackData.points.length; i++) {
    const dx = x - trackData.points[i][0]
    const dy = y - trackData.points[i][1]
    const dist = dx * dx + dy * dy
    
    if (dist < minDist) {
      minDist = dist
      nearestIdx = i
    }
  }

  return nearestIdx / trackData.points.length
}