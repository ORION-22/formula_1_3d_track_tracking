// src/App.jsx
import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Scene } from './components/Scene'
import { Sidebar } from './components/Sidebar'
import { ReplayControls } from './components/ReplayControls'
import { useLiveData } from './hooks/useLiveData'
import { useReplayData } from './hooks/useReplayData'
import { useTrackData } from './hooks/useTrackData'

function App() {
  const [selectedDriver, setSelectedDriver] = useState(null)
  const [cameraMode, setCameraMode] = useState('orbit')
  const [nightMode, setNightMode] = useState(false)
  const [currentTrack, setCurrentTrack] = useState('monza_2024')
  const [mode, setMode] = useState('replay') // 'live' or 'replay'
  const [replayFile, setReplayFile] = useState('monza_race_2024.json')

  const trackData = useTrackData(currentTrack)

  // Use replay or live data based on mode
  const replayData = useReplayData(mode === 'replay' ? replayFile : null, trackData)
  const liveData = useLiveData(mode === 'live' ? trackData : null)

  // Pick the active data source
  const activeData = mode === 'replay' ? replayData : liveData
  const replayControls = mode === 'replay' ? replayData.controls : null
  const replayState = mode === 'replay' ? replayData.replayState : null

  const tracks = [
    { id: 'italy_2025', label: 'Monza', replay: 'monza_race_2025.json' },
    { id: 'monaco_2026', label: 'Monaco', replay: 'monte_carlo_race_2026.json' },
  ]

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex' }}>
      {/* 3D Viewport */}
      <div style={{ flex: 1, position: 'relative' }}>
        <Canvas
          camera={{ position: [0, 150, 150], fov: 45, near: 0.1, far: 5000 }}
          gl={{ antialias: true }}
          dpr={[1, 2]}
        >
          <Scene
            trackData={trackData}
            liveData={activeData}
            selectedDriver={selectedDriver}
            cameraMode={cameraMode}
            nightMode={nightMode}
          />
        </Canvas>

        {/* Top-left: Controls */}
        <div style={{
          position: 'absolute',
          top: 12,
          left: 12,
          color: '#888',
          fontSize: 10,
          fontFamily: 'monospace',
          lineHeight: '1.7',
          pointerEvents: 'none',
          background: '#000000aa',
          padding: '8px 12px',
          borderRadius: 6,
        }}>
          <div style={{ color: '#ccc', marginBottom: 4, fontWeight: 'bold' }}>
            F1 3D TRACK MAP — 2026
          </div>
          <div>W A S D — Move</div>
          <div>Space / Q — Up / Down</div>
          <div>Mouse — Look</div>
          <div>Scroll — Zoom</div>
          <div>Shift — Fast</div>
        </div>

        {/* Top-right: Track + Mode selector */}
        <div style={{
          position: 'absolute',
          top: 12,
          right: 312,
          display: 'flex',
          gap: 6,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          {/* Mode toggle */}
          <button
            onClick={() => setMode(mode === 'live' ? 'replay' : 'live')}
            style={{
              padding: '6px 12px',
              background: mode === 'replay' ? '#8800cc' : '#00cc44',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontSize: 10,
              fontWeight: 'bold',
            }}
          >
            {mode === 'replay' ? '⏪ REPLAY' : '● LIVE'}
          </button>

          <div style={{ width: 1, height: 24, background: '#444' }} />

          {/* Track buttons */}
          {tracks.map(track => (
            <button
              key={track.id}
              onClick={() => {
                setCurrentTrack(track.id)
                if (track.replay) setReplayFile(track.replay)
              }}
              style={{
                padding: '6px 12px',
                background: currentTrack === track.id ? '#e10600' : '#1a1a2ecc',
                color: '#fff',
                border: '1px solid #444',
                borderRadius: 4,
                cursor: 'pointer',
                fontFamily: 'monospace',
                fontSize: 10,
              }}
            >
              {track.label}
            </button>
          ))}
        </div>

        {/* Replay timeline controls */}
        {mode === 'replay' && replayState && replayControls && (
          <ReplayControls
            replayState={replayState}
            controls={replayControls}
          />
        )}

        {/* Camera mode buttons */}
        <div style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}>
          {['orbit', 'follow', 'helicopter', 'corner'].map(m => (
            <button
              key={m}
              onClick={() => setCameraMode(m)}
              style={{
                padding: '8px 14px',
                background: cameraMode === m ? '#e10600' : '#1a1a2ecc',
                color: '#fff',
                border: '1px solid #444',
                borderRadius: 4,
                cursor: 'pointer',
                textTransform: 'capitalize',
                fontFamily: 'monospace',
                fontSize: 11,
              }}
            >
              {m}
            </button>
          ))}

          <div style={{ width: 1, height: 30, background: '#444', margin: '0 4px' }} />

          <button
            onClick={() => setNightMode(!nightMode)}
            style={{
              padding: '8px 14px',
              background: nightMode ? '#1a1a5e' : '#1a1a2ecc',
              color: nightMode ? '#ffcc00' : '#888',
              border: `1px solid ${nightMode ? '#ffcc00' : '#444'}`,
              borderRadius: 4,
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontSize: 11,
            }}
          >
            {nightMode ? '🌙 Night' : '☀️ Day'}
          </button>
        </div>

        {/* Follow hint */}
        {cameraMode === 'follow' && !selectedDriver && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#ffcc00',
            fontFamily: 'monospace',
            fontSize: 14,
            background: '#000000cc',
            padding: '12px 24px',
            borderRadius: 8,
            pointerEvents: 'none',
          }}>
            Select a driver in the sidebar to follow
          </div>
        )}
      </div>

      {/* Sidebar */}
      <Sidebar
        liveData={activeData}
        selectedDriver={selectedDriver}
        onSelectDriver={(driver) => {
          setSelectedDriver(driver)
          if (driver && cameraMode === 'orbit') setCameraMode('follow')
        }}
      />
    </div>
  )
}

export default App