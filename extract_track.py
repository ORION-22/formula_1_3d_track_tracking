# extract_track_2026.py
import fastf1
import numpy as np
import json

fastf1.Cache.enable_cache('./fastf1_cache')

CIRCUITS_2026 = [
    (2025, 'Italy', 'Q'),
    (2026, 'Monaco', 'Q'),
    (2026, 'Australia', 'Q'),
    (2026, 'China', 'Q'),
    (2026, 'Japan', 'Q'),
    (2026, 'Bahrain', 'Q'),
    (2026, 'Saudi Arabia', 'Q'),
    (2026, 'Miami', 'Q'),
    (2026, 'Emilia Romagna', 'Q'),
    (2026, 'Spain', 'Q'),
    (2026, 'Canada', 'Q'),
    (2026, 'Austria', 'Q'),
    (2026, 'Great Britain', 'Q'),
    (2026, 'Belgium', 'Q'),
    (2026, 'Hungary', 'Q'),
    (2026, 'Netherlands', 'Q'),

    (2026, 'Azerbaijan', 'Q'),
    (2026, 'Singapore', 'Q'),
    (2026, 'United States', 'Q'),
    (2026, 'Mexico', 'Q'),
    (2026, 'Brazil', 'Q'),
    (2026, 'Abu Dhabi', 'Q'),
]

def extract(year, gp, session_type='Q'):
    print(f"Extracting {gp} {year}...")
    try:
        session = fastf1.get_session(year, gp, session_type)
        session.load()
    except Exception as e:
        print(f"  Failed to load: {e}")
        return None

    lap = session.laps.pick_fastest()
    tel = lap.get_telemetry()

    x = tel['X'].values.astype(float)
    y = tel['Y'].values.astype(float)
    z = tel['Z'].values.astype(float) if 'Z' in tel.columns else np.zeros(len(x))

    # Also get GPS if available (for live mapping)
    lat = tel['Latitude'].values if 'Latitude' in tel.columns else None
    lon = tel['Longitude'].values if 'Longitude' in tel.columns else None

    # Downsample
    indices = np.linspace(0, len(x) - 1, 500, dtype=int)
    x = x[indices]
    y = y[indices]
    z = z[indices]

    # Center X, Y
    x_center = x.mean()
    y_center = y.mean()
    x = x - x_center
    y = y - y_center

    # Normalize Z (minimum = 0)
    z = z - z.min()

    # Scale
    scale = 0.1
    x *= scale
    y *= scale
    z *= scale

    coords = np.column_stack([x, y, z]).tolist()

    # GPS mapping data
# ALWAYS save the centering offsets, even if lat/lon is missing
    gps_mapping = {
        'lat': lat[indices].tolist() if lat is not None else [],
        'lon': lon[indices].tolist() if lon is not None else [],
        'centerX': float(x_center),
        'centerY': float(y_center),
        'scale': scale,
    }

    track = {
        'name': f'{gp} {year}',
        'points': coords,
        'numPoints': len(coords),
        'gpsMapping': gps_mapping,
        'metadata': {
            'driver': str(lap['Driver']),
            'lapTime': str(lap['LapTime']),
        }
    }

    filename = f"{gp.lower().replace(' ', '_')}_{year}.json"
    with open(filename, 'w') as f:
        json.dump(track, f)
    print(f"  Saved: {filename} | Z: 0 to {max(z):.2f}")
    return filename

# Run extraction
if __name__ == '__main__':
    for year, gp, session in CIRCUITS_2026:
        extract(year, gp, session)