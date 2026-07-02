// src/components/TrackLabels.jsx
import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

export function TrackLabels({ trackData }) {
  const labels = useMemo(() => {
    if (!trackData) return []

    const points = trackData.points.map(p => new THREE.Vector3(p[0], p[2], -p[1]))
    const curve = new THREE.CatmullRomCurve3(points, true)
    const result = []

    // Auto-detect corners
    const segments = 300
    let cornerCount = 0
    let lastCornerT = -0.05

    for (let i = 0; i < segments; i++) {
      const t = i / segments
      const tNext = ((i + 1) % segments) / segments
      const tangent = curve.getTangentAt(t)
      const tangentNext = curve.getTangentAt(tNext)
      const curvature = tangent.angleTo(tangentNext)

      if (curvature > 0.04 && t - lastCornerT > 0.04) {
        cornerCount++
        const point = curve.getPointAt(t)
        const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
        const labelPos = point.clone().sub(lateral.multiplyScalar(1.8))

        result.push({
          position: [labelPos.x, labelPos.y + 0.8, labelPos.z],
          label: `T${cornerCount}`,
          type: 'corner',
        })
        lastCornerT = t
      }
    }

    // Start/Finish
    const sfPoint = curve.getPointAt(0)
    result.push({
      position: [sfPoint.x, sfPoint.y + 1.8, sfPoint.z],
      label: 'START / FINISH',
      type: 'startfinish',
    })

    // Sector labels
    const sectorColors = ['#ff0044', '#00ccff', '#ffcc00']
    ;[0.01, 0.34, 0.67].forEach((t, i) => {
      const point = curve.getPointAt(t)
      result.push({
        position: [point.x, point.y + 1.4, point.z],
        label: `SECTOR ${i + 1}`,
        type: 'sector',
        color: sectorColors[i],
      })
    })

    // DRS
    ;[0.10, 0.58].forEach((t, i) => {
      const point = curve.getPointAt(t)
      result.push({
        position: [point.x, point.y + 1.1, point.z],
        label: `DRS ZONE ${i + 1}`,
        type: 'drs',
      })
    })

    // Pit entry / exit
    const pitEntry = curve.getPointAt(0.92)
    const pitExit = curve.getPointAt(0.12)
    result.push({
      position: [pitEntry.x, pitEntry.y + 1.0, pitEntry.z],
      label: 'PIT ENTRY',
      type: 'pit',
    })
    result.push({
      position: [pitExit.x, pitExit.y + 1.0, pitExit.z],
      label: 'PIT EXIT',
      type: 'pit',
    })

    return result
  }, [trackData])

  return (
    <group>
      {labels.map((l, i) => (
        <Html
          key={i}
          position={l.position}
          center
          zIndexRange={[0, 0]}
          style={getLabelStyle(l.type, l.color)}
        >
          {l.label}
        </Html>
      ))}
    </group>
  )
}

function getLabelStyle(type, color) {
  const base = {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    pointerEvents: 'none',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  }

  switch (type) {
    case 'corner':
      return { ...base, color: '#aaa', fontSize: '9px' }
    case 'startfinish':
      return {
        ...base,
        color: '#fff',
        fontSize: '10px',
        background: '#222',
        padding: '3px 8px',
        borderRadius: '4px',
        border: '1px solid #fff',
        letterSpacing: '1px',
      }
    case 'sector':
      return {
        ...base,
        color: color || '#fff',
        fontSize: '9px',
        background: '#1a1a2ecc',
        padding: '2px 6px',
        borderRadius: '3px',
        border: `1px solid ${color}`,
      }
    case 'drs':
      return {
        ...base,
        color: '#00ff55',
        fontSize: '8px',
        background: '#0a2a0acc',
        padding: '2px 5px',
        borderRadius: '2px',
        border: '1px solid #00ff5544',
      }
    case 'pit':
      return {
        ...base,
        color: '#ffcc00',
        fontSize: '8px',
        background: '#2a2a0acc',
        padding: '2px 5px',
        borderRadius: '2px',
        border: '1px solid #ffcc0044',
      }
    default:
      return { ...base, color: '#888', fontSize: '9px' }
  }
}