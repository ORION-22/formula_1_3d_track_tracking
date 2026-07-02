// src/components/Scene.jsx
import { Suspense, useMemo } from 'react'
import { Stars } from '@react-three/drei'
import { Track } from './Track'
import { CarMarkers } from './CarMarkers'
import { TrackLabels } from './TrackLabels'
import { CameraController } from './CameraController'

export function Scene({ trackData, liveData, selectedDriver, cameraMode, nightMode }) {
  if (!trackData) return null

  const { trackSize, groundY } = useMemo(() => {
    const xs = trackData.points.map(p => p[0])
    const ys = trackData.points.map(p => p[1])
    const zs = trackData.points.map(p => p[2])
    const width = Math.max(...xs) - Math.min(...xs)
    const depth = Math.max(...ys) - Math.min(...ys)
    const trackSize = Math.max(width, depth)
    const minElevation = Math.min(...zs)
    const groundY = minElevation - 1
    return { trackSize, groundY }
  }, [trackData])

  return (
    <>
      {/* === LIGHTING === */}
      {nightMode ? (
        <>
          {/* Night lighting — dim ambient, no sun */}
          <ambientLight intensity={0.08} color="#1a1a3a" />
          <hemisphereLight args={['#0a0a2a', '#000000', 0.1]} />
        </>
      ) : (
        <>
          {/* Day lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[100, 200, 100]} intensity={1.2} />
          <directionalLight position={[-80, 150, -80]} intensity={0.4} />
          <hemisphereLight args={['#b1e1ff', '#0d260d', 0.3]} />
        </>
      )}

      {/* === SKY === */}
      <Stars
        radius={600}
        depth={60}
        count={nightMode ? 8000 : 3000}
        factor={nightMode ? 6 : 4}
      />
      <fog attach="fog" args={[
        nightMode ? '#010108' : '#0a0a1a',
        trackSize * 1.5,
        trackSize * 4,
      ]} />

      {/* === GROUND === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY, 0]} receiveShadow>
        <planeGeometry args={[trackSize * 6, trackSize * 6]} />
        <meshStandardMaterial
          color={nightMode ? '#020205' : '#0d260d'}
          roughness={0.95}
        />
      </mesh>

      {/* === TRACK === */}
      <Suspense fallback={null}>
        <Track data={trackData} nightMode={nightMode} />
      </Suspense>

      {/* === CARS === */}
      <CarMarkers
        trackData={trackData}
        positions={liveData.carPositions}
        selectedDriver={selectedDriver}
        nightMode={nightMode}
      />

      {/* === LABELS === */}
      <TrackLabels trackData={trackData} />

      {/* === CAMERA === */}
      <CameraController
        mode={cameraMode}
        selectedDriver={selectedDriver}
        carPositions={liveData.carPositions}
        trackData={trackData}
      />
    </>
  )
}