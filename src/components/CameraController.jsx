// src/components/CameraController.jsx
import { useEffect, useRef, useMemo } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function CameraController({ mode, selectedDriver, carPositions, trackData }) {
  const { camera, gl } = useThree()
  const keys = useRef({})
  const mouseDown = useRef(false)
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const velocity = useRef(new THREE.Vector3())
  const initialized = useRef(false)
  const followTarget = useRef(new THREE.Vector3())
  const followLookAt = useRef(new THREE.Vector3())

  // Build track curve for follow camera
  const curve = useMemo(() => {
    if (!trackData) return null
    const points = trackData.points.map(p => new THREE.Vector3(p[0], p[2], -p[1]))
    return new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5)
  }, [trackData])

  // Calculate track size
  const trackSize = useMemo(() => {
    if (!trackData) return 50
    const xs = trackData.points.map(p => p[0])
    const ys = trackData.points.map(p => p[1])
    const width = Math.max(...xs) - Math.min(...xs)
    const depth = Math.max(...ys) - Math.min(...ys)
    return Math.max(width, depth)
  }, [trackData])

  // Initial camera position
  useEffect(() => {
    if (!trackData || initialized.current) return
    camera.position.set(0, trackSize * 0.8, trackSize * 0.4)
    camera.lookAt(0, 0, 0)
    euler.current.setFromQuaternion(camera.quaternion)
    initialized.current = true
  }, [trackData, camera, trackSize])

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e) => { keys.current[e.code] = true }
    const onKeyUp = (e) => { keys.current[e.code] = false }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  // Mouse look
  useEffect(() => {
    const canvas = gl.domElement
    const onMouseDown = (e) => {
      if (mode === 'orbit') {
        mouseDown.current = true
        canvas.requestPointerLock?.()
      }
    }
    const onMouseUp = () => {
      mouseDown.current = false
      document.exitPointerLock?.()
    }
    const onMouseMove = (e) => {
      if (mode !== 'orbit') return
      if (!mouseDown.current && !document.pointerLockElement) return
      const sensitivity = 0.002
      euler.current.y -= e.movementX * sensitivity
      euler.current.x -= e.movementY * sensitivity
      euler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.current.x))
    }
    const onContextMenu = (e) => e.preventDefault()
    const onWheel = (e) => {
      if (mode === 'orbit') {
        const direction = new THREE.Vector3()
        camera.getWorldDirection(direction)
        camera.position.addScaledVector(direction, -e.deltaY * 0.05)
      }
    }

    canvas.addEventListener('mousedown', onMouseDown)
    canvas.addEventListener('mouseup', onMouseUp)
    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('contextmenu', onContextMenu)
    canvas.addEventListener('wheel', onWheel)
    return () => {
      canvas.removeEventListener('mousedown', onMouseDown)
      canvas.removeEventListener('mouseup', onMouseUp)
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('contextmenu', onContextMenu)
      canvas.removeEventListener('wheel', onWheel)
    }
  }, [gl, camera, mode])

  useFrame((state, delta) => {
    if (mode === 'orbit') {
      // === WASD FPS Camera ===
      const speed = keys.current['ShiftLeft'] ? 150 : 50
      const moveDir = new THREE.Vector3()
      const forward = new THREE.Vector3()
      camera.getWorldDirection(forward)
      forward.y = 0
      forward.normalize()
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

      if (keys.current['KeyW']) moveDir.add(forward)
      if (keys.current['KeyS']) moveDir.sub(forward)
      if (keys.current['KeyD']) moveDir.add(right)
      if (keys.current['KeyA']) moveDir.sub(right)
      if (keys.current['Space']) moveDir.y += 1
      if (keys.current['KeyQ']) moveDir.y -= 1

      const targetVelocity = moveDir.normalize().multiplyScalar(speed * delta)
      velocity.current.lerp(targetVelocity, 0.12)
      camera.position.add(velocity.current)
      camera.quaternion.setFromEuler(euler.current)

    } else if (mode === 'follow') {
      // === Follow/Chase Camera ===
      if (!selectedDriver || !carPositions[selectedDriver] || !curve) return

      const carData = carPositions[selectedDriver]
      const t = carData.trackT || 0

      // Car position on track
      const carPos = curve.getPointAt(t)
      const carTangent = curve.getTangentAt(t).normalize()

      // Camera behind and above the car
      const behindDistance = 3
      const aboveDistance = 1.5
      const cameraTarget = carPos.clone()
        .sub(carTangent.clone().multiplyScalar(behindDistance))
      cameraTarget.y += aboveDistance

      // Look ahead of the car
      const lookAheadT = (t + 0.01) % 1
      const lookTarget = curve.getPointAt(lookAheadT)
      lookTarget.y += 0.3

      // Smooth follow
      followTarget.current.lerp(cameraTarget, 0.04)
      followLookAt.current.lerp(lookTarget, 0.06)

      camera.position.copy(followTarget.current)
      camera.lookAt(followLookAt.current)

    } else if (mode === 'helicopter') {
      // === Helicopter Orbit ===
      const time = Date.now() * 0.00005
      const radius = trackSize * 0.6
      camera.position.set(
        Math.cos(time) * radius,
        trackSize * 0.7,
        Math.sin(time) * radius
      )
      camera.lookAt(0, 0, 0)

    } else if (mode === 'corner') {
      // === Corner Cam (static position looking at a corner) ===
      if (!curve) return
      // Pick a corner (high curvature point)
      const cornerT = 0.25 // adjust to pick different corners
      const cornerPoint = curve.getPointAt(cornerT)
      const tangent = curve.getTangentAt(cornerT)
      const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

      // Camera on the outside, looking at the corner
      const camPos = cornerPoint.clone().add(lateral.multiplyScalar(4))
      camPos.y += 2

      camera.position.lerp(camPos, 0.02)
      camera.lookAt(cornerPoint)
    }
  })

  return null
}