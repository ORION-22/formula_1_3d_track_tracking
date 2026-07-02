// src/components/CarMarkers.jsx
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { TEAM_COLORS } from '../utils/constants'

export function CarMarkers({ trackData, positions, selectedDriver, nightMode }) {
  const curve = useMemo(() => {
    if (!trackData) return null
    const points = trackData.points.map(p => new THREE.Vector3(p[0], p[2], -p[1]))
    return new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5)
  }, [trackData])

  if (!positions || !curve) return null

  return (
    <group>
      {Object.entries(positions).map(([driverNum, posData]) => (
        <CarDot
          key={driverNum}
          driverNumber={driverNum}
          posData={posData}
          curve={curve}
          isSelected={selectedDriver === driverNum}
          nightMode={nightMode}
        />
      ))}
    </group>
  )
}

function CarDot({ driverNumber, posData, curve, isSelected, nightMode }) {
  const meshRef = useRef()
  const trailRef = useRef()
  const currentT = useRef(posData.trackT || 0)
  const trailPositions = useRef([])

  const color = useMemo(() => {
    return TEAM_COLORS[posData.team] || '#ffffff'
  }, [posData.team])

  useFrame((state) => {
    if (!meshRef.current) return

    const targetT = posData.trackT || 0
    let diff = targetT - currentT.current
    if (diff > 0.5) diff -= 1
    if (diff < -0.5) diff += 1
    currentT.current += diff * 0.08
    if (currentT.current > 1) currentT.current -= 1
    if (currentT.current < 0) currentT.current += 1

    const point = curve.getPointAt(currentT.current)
    meshRef.current.position.set(point.x, point.y + 0.4, point.z)

    // Pulse for selected
    if (isSelected) {
      const scale = 1.4 + Math.sin(state.clock.elapsedTime * 5) * 0.3
      meshRef.current.children[0].scale.setScalar(scale)
    }

    // Trail effect (store last N positions)
    trailPositions.current.push(point.clone())
    if (trailPositions.current.length > 15) {
      trailPositions.current.shift()
    }
  })

  return (
    <group ref={meshRef}>
      {/* Main car marker */}
      <mesh castShadow>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={nightMode ? 1.2 : (isSelected ? 0.8 : 0.4)}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>

      {/* Headlight (night mode) */}
      {nightMode && (
        <pointLight
          position={[0, 0.2, 0]}
          color={color}
          intensity={1.5}
          distance={3}
          decay={2}
        />
      )}

      {/* Selection ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
          <ringGeometry args={[0.5, 0.65, 24]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Driver label */}
      <Html
        position={[0, 0.7, 0]}
        center
        zIndexRange={[0, 0]}
        style={{
          background: isSelected ? color : `${color}cc`,
          color: '#fff',
          padding: isSelected ? '2px 8px' : '1px 5px',
          borderRadius: '3px',
          fontSize: isSelected ? '11px' : '9px',
          fontWeight: 'bold',
          fontFamily: 'monospace',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          border: isSelected ? '2px solid white' : 'none',
          boxShadow: nightMode ? `0 0 8px ${color}` : 'none',
        }}
      >
        {posData.abbreviation}
      </Html>
    </group>
  )
}