// src/components/Track.jsx
import { useMemo } from 'react'
import * as THREE from 'three'

export function Track({ data, nightMode }) {
  const trackElements = useMemo(() => {
    const points = data.points.map(p => new THREE.Vector3(p[0], p[2], -p[1]))
    const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5)

    // Main track
    const trackGeo = new THREE.TubeGeometry(curve, 1000, 0.65, 8, true)

    // Kerbs
    const kerbLeftGeo = createOffsetTube(curve, 0.78, 0.1, 800)
    const kerbRightGeo = createOffsetTube(curve, -0.78, 0.1, 800)

    // White edge lines
    const edgeLeftGeo = createOffsetTube(curve, 0.67, 0.025, 800)
    const edgeRightGeo = createOffsetTube(curve, -0.67, 0.025, 800)

    // Start/Finish
    const startFinishGeo = createCrossTrackLine(curve, 0, 0.7, 0.08)

    // DRS zones
    const drsZones = [
      { start: 0.05, end: 0.18 },
      { start: 0.52, end: 0.67 },
    ].map(zone => ({
      startLine: createCrossTrackLine(curve, zone.start, 0.7, 0.06),
      endLine: createCrossTrackLine(curve, zone.end, 0.7, 0.06),
      strip: createDRSStrip(curve, zone.start, zone.end),
    }))

    // Sector markers
    const sectorColors = ['#ff0044', '#00ccff', '#ffcc00']
    const sectorMarkers = [0, 0.33, 0.66].map((t, i) => ({
      geometry: createCrossTrackLine(curve, t, 0.75, 0.06),
      color: sectorColors[i],
    }))

    // Gravel
    const gravelPatches = createGravelPatches(curve)

    // Pit lane
    const pitLane = createPitLane(curve)

    // Grandstands
    const grandstands = createGrandstands(curve)

    // Track lights (for night mode)
    const trackLights = createTrackLights(curve)

    return {
      curve, trackGeo, kerbLeftGeo, kerbRightGeo,
      edgeLeftGeo, edgeRightGeo, startFinishGeo,
      drsZones, sectorMarkers, gravelPatches,
      pitLane, grandstands, trackLights,
    }
  }, [data])

  const {
    curve, trackGeo, kerbLeftGeo, kerbRightGeo,
    edgeLeftGeo, edgeRightGeo, startFinishGeo,
    drsZones, sectorMarkers, gravelPatches,
    pitLane, grandstands, trackLights,
  } = trackElements

  return (
    <group>
      {/* === TRACK SURFACE === */}
      <mesh geometry={trackGeo} receiveShadow>
        <meshStandardMaterial
          color={nightMode ? '#222222' : '#2d2d2d'}
          roughness={0.85}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* === KERBS === */}
      <mesh geometry={kerbLeftGeo}>
        <meshStandardMaterial
          color="#cc1111"
          roughness={0.5}
          side={THREE.DoubleSide}
          emissive={nightMode ? '#cc1111' : '#000000'}
          emissiveIntensity={nightMode ? 0.1 : 0}
        />
      </mesh>
      <mesh geometry={kerbRightGeo}>
        <meshStandardMaterial
          color="#cc1111"
          roughness={0.5}
          side={THREE.DoubleSide}
          emissive={nightMode ? '#cc1111' : '#000000'}
          emissiveIntensity={nightMode ? 0.1 : 0}
        />
      </mesh>

      {/* === WHITE EDGE LINES === */}
      <mesh geometry={edgeLeftGeo}>
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.3}
          side={THREE.DoubleSide}
          emissive={nightMode ? '#ffffff' : '#000000'}
          emissiveIntensity={nightMode ? 0.3 : 0}
        />
      </mesh>
      <mesh geometry={edgeRightGeo}>
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.3}
          side={THREE.DoubleSide}
          emissive={nightMode ? '#ffffff' : '#000000'}
          emissiveIntensity={nightMode ? 0.3 : 0}
        />
      </mesh>

      {/* === START/FINISH LINE === */}
      <mesh geometry={startFinishGeo}>
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={nightMode ? 0.5 : 0.2}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* === DRS ZONES === */}
      {drsZones.map((zone, i) => (
        <group key={`drs-${i}`}>
          <mesh geometry={zone.startLine}>
            <meshStandardMaterial
              color="#00dd44"
              emissive="#00dd44"
              emissiveIntensity={nightMode ? 0.8 : 0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={zone.strip}>
            <meshStandardMaterial
              color="#00ff55"
              transparent
              opacity={nightMode ? 0.5 : 0.3}
              emissive="#00ff55"
              emissiveIntensity={nightMode ? 0.4 : 0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={zone.endLine}>
            <meshStandardMaterial
              color="#ff6600"
              emissive="#ff6600"
              emissiveIntensity={nightMode ? 0.8 : 0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* === SECTOR MARKERS === */}
      {sectorMarkers.map((marker, i) => (
        <mesh key={`sector-${i}`} geometry={marker.geometry}>
          <meshStandardMaterial
            color={marker.color}
            emissive={marker.color}
            emissiveIntensity={nightMode ? 0.7 : 0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* === GRAVEL TRAPS === */}
      {gravelPatches.map((patch, i) => (
        <mesh
          key={`gravel-${i}`}
          position={patch.position}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[patch.size, 8]} />
          <meshStandardMaterial color="#8b7355" roughness={1} />
        </mesh>
      ))}

      {/* === PIT LANE === */}
      {pitLane && (
        <group>
          <mesh geometry={pitLane.geometry}>
            <meshStandardMaterial
              color="#3d3d3d"
              roughness={0.8}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={pitLane.edgeGeo}>
            <meshStandardMaterial
              color="#ffcc00"
              emissive={nightMode ? '#ffcc00' : '#000000'}
              emissiveIntensity={nightMode ? 0.3 : 0}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Pit boxes */}
          {pitLane.pitBoxes.map((box, i) => (
            <mesh key={`pitbox-${i}`} position={box.position} rotation={box.rotation}>
              <boxGeometry args={box.size} />
              <meshStandardMaterial color="#1a1a2e" roughness={0.7} />
            </mesh>
          ))}
          {/* Pit wall */}
          <mesh geometry={pitLane.wallGeo}>
            <meshStandardMaterial color="#555555" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* === GRANDSTANDS === */}
      {grandstands.map((stand, i) => (
        <group key={`stand-${i}`} position={stand.position} rotation={stand.rotation}>
          {/* Main structure */}
          <mesh>
            <boxGeometry args={stand.size} />
            <meshStandardMaterial
              color={stand.color}
              roughness={0.7}
              metalness={0.1}
            />
          </mesh>
          {/* Roof */}
          <mesh position={[0, stand.size[1] / 2 + 0.15, 0]}>
            <boxGeometry args={[stand.size[0] * 1.1, 0.15, stand.size[2] * 1.3]} />
            <meshStandardMaterial color="#444444" metalness={0.4} roughness={0.3} />
          </mesh>
          {/* Seats (colored rows) */}
          {[0, 1, 2].map(row => (
            <mesh
              key={row}
              position={[0, -stand.size[1] / 2 + row * (stand.size[1] / 3) + 0.2, 0]}
            >
              <boxGeometry args={[stand.size[0] * 0.9, 0.1, stand.size[2] * 0.3]} />
              <meshStandardMaterial
                color={['#ff4444', '#ffaa00', '#4488ff'][row]}
                roughness={0.5}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* === TRACK LIGHTS (Night Mode) === */}
      {nightMode && trackLights.map((light, i) => (
        <group key={`light-${i}`}>
          {/* Light pole */}
          <mesh position={light.polePosition}>
            <cylinderGeometry args={[0.03, 0.05, light.poleHeight, 6]} />
            <meshStandardMaterial color="#666666" metalness={0.6} />
          </mesh>
          {/* Light head */}
          <mesh position={light.headPosition}>
            <boxGeometry args={[0.3, 0.1, 0.15]} />
            <meshStandardMaterial
              color="#ffeecc"
              emissive="#ffeecc"
              emissiveIntensity={1}
            />
          </mesh>
          {/* Actual point light */}
          <pointLight
            position={light.headPosition}
            color="#ffeedd"
            intensity={2}
            distance={8}
            decay={2}
          />
        </group>
      ))}

      {/* === RACING LINE === */}
      <mesh>
        <tubeGeometry args={[curve, 600, 0.015, 4, true]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
      </mesh>
    </group>
  )
}


// ============ HELPER FUNCTIONS ============

function createOffsetTube(mainCurve, offsetDistance, radius, segments) {
  const offsetPoints = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const point = mainCurve.getPointAt(t)
    const tangent = mainCurve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    offsetPoints.push(point.clone().add(lateral.multiplyScalar(offsetDistance)))
  }
  const offsetCurve = new THREE.CatmullRomCurve3(offsetPoints, true)
  return new THREE.TubeGeometry(offsetCurve, segments, radius, 6, true)
}

function createCrossTrackLine(curve, t, width, thickness) {
  const point = curve.getPointAt(t)
  const tangent = curve.getTangentAt(t)
  const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
  const forward = tangent.clone().normalize()
  const lift = 0.08

  const v1 = point.clone().add(lateral.clone().multiplyScalar(width)).add(forward.clone().multiplyScalar(thickness))
  const v2 = point.clone().add(lateral.clone().multiplyScalar(width)).sub(forward.clone().multiplyScalar(thickness))
  const v3 = point.clone().sub(lateral.clone().multiplyScalar(width)).add(forward.clone().multiplyScalar(thickness))
  const v4 = point.clone().sub(lateral.clone().multiplyScalar(width)).sub(forward.clone().multiplyScalar(thickness))
  v1.y += lift; v2.y += lift; v3.y += lift; v4.y += lift

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(
    new Float32Array([v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z, v4.x, v4.y, v4.z]), 3
  ))
  geometry.setIndex([0, 2, 1, 1, 2, 3])
  geometry.computeVertexNormals()
  return geometry
}

function createDRSStrip(curve, startT, endT) {
  const points = []
  const steps = 80
  for (let i = 0; i <= steps; i++) {
    const t = startT + (endT - startT) * (i / steps)
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    const p = point.clone().add(lateral.multiplyScalar(0.55))
    p.y += 0.06
    points.push(p)
  }
  const stripCurve = new THREE.CatmullRomCurve3(points, false)
  return new THREE.TubeGeometry(stripCurve, steps, 0.05, 4, false)
}

function createGravelPatches(curve) {
  const patches = []
  const segments = 300
  for (let i = 0; i < segments; i++) {
    const t = i / segments
    const tNext = ((i + 1) % segments) / segments
    const tangent = curve.getTangentAt(t)
    const tangentNext = curve.getTangentAt(tNext)
    const curvature = tangent.angleTo(tangentNext)
    if (curvature > 0.04) {
      const point = curve.getPointAt(t)
      const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
      const outerPoint = point.clone().add(lateral.multiplyScalar(1.6))
      patches.push({
        position: [outerPoint.x, point.y - 0.1, outerPoint.z],
        size: 0.5 + curvature * 10,
      })
    }
  }
  return patches.filter((_, i) => i % 5 === 0)
}

function createPitLane(mainCurve) {
  // Pit lane runs parallel to the start/finish straight
  // Entry around t=0.9, exit around t=0.1 (shortcutting through the inside)
  const pitEntryT = 0.92
  const pitExitT = 0.12
  const pitOffset = -2.5 // Inside of the track

  const pitPoints = []
  const numPoints = 150

  for (let i = 0; i <= numPoints; i++) {
    const frac = i / numPoints

    // Interpolate along the main track from entry to exit
    let t
    if (pitEntryT > pitExitT) {
      // Wraps around t=0
      const totalRange = (1 - pitEntryT) + pitExitT
      t = (pitEntryT + frac * totalRange) % 1
    } else {
      t = pitEntryT + frac * (pitExitT - pitEntryT)
    }

    const point = mainCurve.getPointAt(t)
    const tangent = mainCurve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

    // Offset inward with smooth entry/exit blend
    let offset = pitOffset
    // Smooth blend at entry and exit
    if (frac < 0.15) {
      offset = pitOffset * (frac / 0.15) // gradually move in
    } else if (frac > 0.85) {
      offset = pitOffset * ((1 - frac) / 0.15) // gradually rejoin
    }

    const pitPoint = point.clone().add(lateral.multiplyScalar(offset))
    pitPoint.y += 0.01 // Slightly above ground
    pitPoints.push(pitPoint)
  }

  const pitCurve = new THREE.CatmullRomCurve3(pitPoints, false)
  const geometry = new THREE.TubeGeometry(pitCurve, 200, 0.35, 8, false)

  // Pit lane edge line (yellow)
  const edgePoints = []
  for (let i = 0; i <= 100; i++) {
    const t = i / 100
    const point = pitCurve.getPointAt(t)
    const tangent = pitCurve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    edgePoints.push(point.clone().add(lateral.multiplyScalar(0.38)))
  }
  const edgeCurve = new THREE.CatmullRomCurve3(edgePoints, false)
  const edgeGeo = new THREE.TubeGeometry(edgeCurve, 100, 0.025, 4, false)

  // Pit boxes (garages along the pit lane)
  const pitBoxes = []
  for (let i = 0; i < 10; i++) {
    const t = 0.2 + (i / 10) * 0.6 // Spread along middle section
    const point = pitCurve.getPointAt(t)
    const tangent = pitCurve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

    const boxPos = point.clone().add(lateral.multiplyScalar(-0.8))
    const angle = Math.atan2(tangent.x, tangent.z)

    pitBoxes.push({
      position: [boxPos.x, boxPos.y + 0.25, boxPos.z],
      rotation: [0, angle, 0],
      size: [0.6, 0.5, 0.4],
    })
  }

  // Pit wall (separates pit lane from track)
  const wallPoints = []
  for (let i = 0; i <= 80; i++) {
    const t = 0.15 + (i / 80) * 0.7
    const point = pitCurve.getPointAt(t)
    const tangent = pitCurve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    const wallPoint = point.clone().add(lateral.multiplyScalar(0.42))
    wallPoint.y += 0.15
    wallPoints.push(wallPoint)
  }
  const wallCurve = new THREE.CatmullRomCurve3(wallPoints, false)
  const wallGeo = new THREE.TubeGeometry(wallCurve, 80, 0.08, 4, false)

  return { geometry, edgeGeo, pitBoxes, wallGeo }
}

function createGrandstands(curve) {
  const stands = []
  const segments = 200

  // Find straight sections (low curvature) for grandstands
  const straights = []
  let straightStart = null

  for (let i = 0; i < segments; i++) {
    const t = i / segments
    const tNext = ((i + 1) % segments) / segments
    const tangent = curve.getTangentAt(t)
    const tangentNext = curve.getTangentAt(tNext)
    const curvature = tangent.angleTo(tangentNext)

    if (curvature < 0.01) {
      if (straightStart === null) straightStart = t
    } else {
      if (straightStart !== null) {
        const straightEnd = t
        const length = straightEnd - straightStart
        if (length > 0.05) { // Only long straights
          straights.push({ start: straightStart, end: straightEnd })
        }
        straightStart = null
      }
    }
  }

  // Place grandstands along straights
  straights.slice(0, 4).forEach((straight, idx) => {
    const midT = (straight.start + straight.end) / 2
    const point = curve.getPointAt(midT)
    const tangent = curve.getTangentAt(midT)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    const angle = Math.atan2(tangent.x, tangent.z)

    // Place on outside of track
    const standPos = point.clone().add(lateral.multiplyScalar(3))
    const length = (straight.end - straight.start) * 50 // Scale to track

    stands.push({
      position: [standPos.x, standPos.y + 0.6, standPos.z],
      rotation: [0, angle, 0],
      size: [Math.min(length, 4), 1.2, 0.8],
      color: ['#2a2a4e', '#1a3a2a', '#3a2a1a', '#2a1a3a'][idx % 4],
    })
  })

  // Also add grandstand at start/finish
  const sfPoint = curve.getPointAt(0.0)
  const sfTangent = curve.getTangentAt(0.0)
  const sfLateral = new THREE.Vector3(-sfTangent.z, 0, sfTangent.x).normalize()
  const sfAngle = Math.atan2(sfTangent.x, sfTangent.z)
  const sfPos = sfPoint.clone().add(sfLateral.multiplyScalar(3.5))

  stands.push({
    position: [sfPos.x, sfPos.y + 0.8, sfPos.z],
    rotation: [0, sfAngle, 0],
    size: [5, 1.5, 1.0],
    color: '#2a2a4e',
  })

  return stands
}

function createTrackLights(curve) {
  const lights = []
  const numLights = 40 // Lights around the track

  for (let i = 0; i < numLights; i++) {
    const t = i / numLights
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)
    const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

    // Alternate sides
    const side = i % 2 === 0 ? 1.3 : -1.3
    const poleBase = point.clone().add(lateral.multiplyScalar(side))

    const poleHeight = 3
    lights.push({
      polePosition: [poleBase.x, poleBase.y + poleHeight / 2, poleBase.z],
      headPosition: [poleBase.x, poleBase.y + poleHeight, poleBase.z],
      poleHeight: poleHeight,
    })
  }

  // Reduce to every 3rd light to save performance
  return lights.filter((_, i) => i % 3 === 0)
}