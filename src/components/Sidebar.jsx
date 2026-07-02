// src/components/Sidebar.jsx
import { TEAM_COLORS, DRIVER_INFO, TIRE_COLORS } from '../utils/constants'

export function Sidebar({ liveData, selectedDriver, onSelectDriver }) {
  const { carPositions, timing, stints, sessionInfo, connectionStatus } = liveData

  // Sort by race position (from timing data) or trackT
  const sorted = Object.entries(carPositions).sort((a, b) => {
    const posA = timing[a[0]]?.position || 99
    const posB = timing[b[0]]?.position || 99
    if (posA !== posB) return posA - posB
    return (b[1].trackT || 0) - (a[1].trackT || 0)
  })

  return (
    <div style={{
      width: 300,
      background: '#12121e',
      color: '#fff',
      fontFamily: "'Courier New', monospace",
      fontSize: 11,
      overflowY: 'auto',
      borderLeft: '1px solid #2a2a3e',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        padding: '10px 16px',
        background: '#e10600',
        fontWeight: 'bold',
        fontSize: 13,
        textAlign: 'center',
        letterSpacing: '3px',
      }}>
        F1 LIVE TIMING
      </div>

      {/* Session info */}
      <div style={{
        padding: '8px 12px',
        background: '#1a1a2e',
        borderBottom: '1px solid #2a2a3e',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 10,
      }}>
        <div>
          <div style={{ color: '#ccc', fontWeight: 'bold' }}>
            {sessionInfo?.circuit || 'SIMULATION'}
          </div>
          <div style={{ color: '#666', marginTop: 2 }}>
            {sessionInfo?.name || 'Demo Mode'}
          </div>
        </div>
        <div style={{
          padding: '3px 8px',
          borderRadius: 3,
          fontSize: 9,
          fontWeight: 'bold',
          background: connectionStatus === 'live' ? '#00cc44' :
                     connectionStatus === 'simulating' ? '#ff8800' : '#cc0000',
          color: '#fff',
        }}>
          {connectionStatus === 'live' ? '● LIVE' :
           connectionStatus === 'simulating' ? '● SIM' : '● OFFLINE'}
        </div>
      </div>

      {/* Column headers */}
      <div style={{
        display: 'flex',
        padding: '6px 12px',
        borderBottom: '1px solid #2a2a3e',
        fontSize: 8,
        color: '#555',
        letterSpacing: '0.5px',
      }}>
        <span style={{ width: 22 }}>P</span>
        <span style={{ width: 6 }} />
        <span style={{ flex: 1, marginLeft: 8 }}>DRIVER</span>
        <span style={{ width: 20, textAlign: 'center' }}>TIRE</span>
        <span style={{ width: 60, textAlign: 'right' }}>SPEED</span>
      </div>

      {/* Driver list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {sorted.map(([num, data], index) => {
          const color = TEAM_COLORS[data.team] || '#666'
          const isSelected = selectedDriver === num
          const stint = stints[num]
          const tireCompound = stint?.compound || null
          const tireColor = TIRE_COLORS[tireCompound] || '#666'
          const position = timing[num]?.position || index + 1

          return (
            <div
              key={num}
              onClick={() => onSelectDriver(isSelected ? null : num)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '7px 12px',
                borderBottom: '1px solid #1a1a28',
                cursor: 'pointer',
                background: isSelected ? '#2a2a5e' : 'transparent',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) e.currentTarget.style.background = '#1a1a38'
              }}
              onMouseLeave={(e) => {
                if (!isSelected) e.currentTarget.style.background = 'transparent'
              }}
            >
              {/* Position */}
              <span style={{
                width: 22,
                fontWeight: 'bold',
                fontSize: index < 3 ? 13 : 11,
                color: index === 0 ? '#ffd700' :
                       index === 1 ? '#c0c0c0' :
                       index === 2 ? '#cd7f32' : '#888',
              }}>
                {position}
              </span>

              {/* Team color bar */}
              <div style={{
                width: 4,
                height: 26,
                background: color,
                borderRadius: 2,
              }} />

              {/* Driver info */}
              <div style={{ flex: 1, marginLeft: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 'bold', fontSize: 12, color: '#eee' }}>
                    {data.abbreviation}
                  </span>
                  <span style={{ fontSize: 9, color: '#555' }}>#{num}</span>
                </div>
                <div style={{ fontSize: 8, color: '#555', marginTop: 1 }}>
                  {data.team}
                </div>
              </div>

              {/* Tire indicator */}
              <div style={{
                width: 20,
                display: 'flex',
                justifyContent: 'center',
              }}>
                {tireCompound && (
                  <div style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    border: `2px solid ${tireColor}`,
                    background: '#1a1a2e',
                  }} />
                )}
              </div>

              {/* Speed */}
              <div style={{ width: 60, textAlign: 'right' }}>
                <span style={{ color: '#aaa', fontSize: 11 }}>
                  {Math.round(data.speed || 0)}
                </span>
                <span style={{ fontSize: 8, color: '#555', marginLeft: 2 }}>
                  kph
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer info */}
      <div style={{
        padding: '8px 12px',
        background: '#0a0a15',
        borderTop: '1px solid #2a2a3e',
        fontSize: 9,
        color: '#444',
        textAlign: 'center',
      }}>
        {connectionStatus === 'live'
          ? 'Connected to OpenF1 • Data updates every 2.5s'
          : 'Click a driver to follow • Simulation mode'}
      </div>
    </div>
  )
}