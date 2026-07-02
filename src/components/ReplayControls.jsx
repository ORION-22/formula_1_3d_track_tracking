// src/components/ReplayControls.jsx

export function ReplayControls({ replayState, controls }) {
  const { isPlaying, speed, currentTime, totalDuration, progress } = replayState

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = Math.floor(seconds % 60)
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    return `${m}:${s.toString().padStart(2, '0')}`
  }

const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const newProgress = Math.max(0, Math.min(1, x / rect.width))
    
    // Pass the 0-1 percentage to the parent (which is what it expects!)
    controls.seekTo(newProgress)
  }
  return (
    <div style={{
      position: 'absolute',
      bottom: 70,
      left: 20,
      right: 320,
      background: '#1a1a2eee',
      borderRadius: 8,
      padding: '10px 16px',
      border: '1px solid #333',
      fontFamily: 'monospace',
      color: '#fff',
    }}>
      {/* Timeline bar */}
      <div
        onClick={handleSeek}
        style={{
          width: '100%',
          height: 6,
          background: '#333',
          borderRadius: 3,
          cursor: 'pointer',
          position: 'relative',
          marginBottom: 10,
        }}
      >
        {/* Progress fill */}
        <div style={{
          width: `${progress * 100}%`,
          height: '100%',
          background: '#e10600',
          borderRadius: 3,
          transition: 'width 0.1s linear',
        }} />
        {/* Playhead */}
        <div style={{
          position: 'absolute',
          left: `${progress * 100}%`,
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: '#fff',
          border: '2px solid #e10600',
          boxShadow: '0 0 4px rgba(0,0,0,0.5)',
        }} />
      </div>

      {/* Controls row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Play/Pause */}
        <button
          onClick={() => isPlaying ? controls.pause() : controls.play()}
          style={{
            width: 32,
            height: 32,
            border: 'none',
            borderRadius: '50%',
            background: '#e10600',
            color: '#fff',
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        {/* Restart */}
        <button
          onClick={controls.restart}
          style={{
            background: 'none',
            border: '1px solid #555',
            borderRadius: 4,
            color: '#aaa',
            padding: '4px 8px',
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: 'monospace',
          }}
        >
          ⏮ Reset
        </button>

        {/* Time display */}
        <div style={{ fontSize: 11, color: '#ccc' }}>
          {formatTime(currentTime)} / {formatTime(totalDuration)}
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Speed controls */}
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: 9, color: '#666', marginRight: 4 }}>SPEED:</span>
          {[1, 2, 4, 8, 16, 32].map(s => (
            <button
              key={s}
              onClick={() => controls.setSpeed(s)}
              style={{
                padding: '3px 7px',
                border: speed === s ? '1px solid #e10600' : '1px solid #444',
                borderRadius: 3,
                background: speed === s ? '#e10600' : 'transparent',
                color: speed === s ? '#fff' : '#888',
                fontSize: 10,
                cursor: 'pointer',
                fontFamily: 'monospace',
              }}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}