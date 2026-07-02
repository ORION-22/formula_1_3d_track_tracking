// src/utils/gpsMapper.js

/**
 * Maps OpenF1 location coordinates to the track's t-parameter.
 * OpenF1 gives x/y in the same coordinate system as FastF1 telemetry.
 * We just need to find the nearest point on our track spline.
 */
export class TrackPositionMapper {
  constructor(trackData) {
    if (!trackData || !trackData.points) {
      this.ready = false
      return
    }

    this.points = trackData.points
    this.numPoints = trackData.points.length
    this.ready = true

    // Pre-compute cumulative distances for better interpolation
    this.distances = [0]
    for (let i = 1; i < this.numPoints; i++) {
      const dx = this.points[i][0] - this.points[i-1][0]
      const dy = this.points[i][1] - this.points[i-1][1]
      this.distances.push(this.distances[i-1] + Math.sqrt(dx*dx + dy*dy))
    }
    this.totalDistance = this.distances[this.numPoints - 1]
  }

  /**
   * Find t (0-1) for given raw coordinates from OpenF1
   * @param {number} rawX - X from OpenF1 /location endpoint
   * @param {number} rawY - Y from OpenF1 /location endpoint
   * @param {number} scale - Scale factor used in extraction (default 0.1)
   * @returns {number} t parameter (0-1) along track
   */
  findT(rawX, rawY, scale = 0.1) {
    if (!this.ready) return 0

    const x = rawX * scale
    const y = rawY * scale

    // Find 2 nearest points for interpolation
    let minDist = Infinity
    let secondDist = Infinity
    let nearestIdx = 0
    let secondIdx = 0

    for (let i = 0; i < this.numPoints; i++) {
      const dx = x - this.points[i][0]
      const dy = y - this.points[i][1]
      const dist = dx * dx + dy * dy

      if (dist < minDist) {
        secondDist = minDist
        secondIdx = nearestIdx
        minDist = dist
        nearestIdx = i
      } else if (dist < secondDist) {
        secondDist = dist
        secondIdx = i
      }
    }

    // Interpolate between the two nearest points
    const totalInvDist = (1/Math.sqrt(minDist)) + (1/Math.sqrt(secondDist))
    const w1 = (1/Math.sqrt(minDist)) / totalInvDist
    const w2 = (1/Math.sqrt(secondDist)) / totalInvDist

    const t = (nearestIdx * w1 + secondIdx * w2) / this.numPoints

    return ((t % 1) + 1) % 1 // Ensure 0-1 range
  }
}s