# gps_mapper.py
import numpy as np
from scipy.spatial import cKDTree


class GPSToTrackMapper:
    """
    Maps GPS coordinates (lat/lon from OpenF1) to 3D track positions.
    Uses a KD-tree for fast nearest-neighbor lookup.
    """

    def __init__(self, track_data):
        gps = track_data['gpsMapping']
        self.lats = np.array(gps['lat'])
        self.lons = np.array(gps['lon'])
        self.track_x = np.array(gps['trackX'])
        self.track_y = np.array(gps['trackY'])
        self.track_z = np.array(gps['trackZ'])

        # Build KD-tree on GPS coordinates
        gps_points = np.column_stack([self.lats, self.lons])
        self.tree = cKDTree(gps_points)

        # Track spline parameter (0 to 1 around the lap)
        self.t_values = np.linspace(0, 1, len(self.lats))

    def gps_to_track(self, lat, lon):
        """
        Convert a GPS position to 3D track coordinates.
        Returns (x, y, z) in track-local space AND normalized t (0-1).
        """
        # Find nearest track point
        dist, idx = self.tree.query([lat, lon])

        # Interpolate between neighboring points for smoothness
        if idx > 0 and idx < len(self.lats) - 1:
            # Check which neighbor is closer for interpolation
            prev_idx = idx - 1
            next_idx = idx + 1

            # Project onto the segment for sub-point accuracy
            t_local = self._project_to_segment(
                lat, lon, idx, prev_idx, next_idx
            )
        else:
            t_local = self.t_values[idx]

        # Interpolate 3D position
        x = np.interp(t_local, self.t_values, self.track_x)
        y = np.interp(t_local, self.t_values, self.track_y)
        z = np.interp(t_local, self.t_values, self.track_z)

        return {'x': x, 'y': y, 'z': z, 't': t_local}

    def _project_to_segment(self, lat, lon, idx, prev_idx, next_idx):
        """Project point onto nearest track segment for smoother mapping."""
        p = np.array([lat, lon])
        a = np.array([self.lats[prev_idx], self.lons[prev_idx]])
        b = np.array([self.lats[idx], self.lons[idx]])
        c = np.array([self.lats[next_idx], self.lons[next_idx]])

        # Check projection on segment a-b vs b-c
        ab = b - a
        ap = p - a
        t_ab = np.dot(ap, ab) / (np.dot(ab, ab) + 1e-10)
        t_ab = np.clip(t_ab, 0, 1)

        bc = c - b
        bp = p - b
        t_bc = np.dot(bp, bc) / (np.dot(bc, bc) + 1e-10)
        t_bc = np.clip(t_bc, 0, 1)

        # Choose the closer segment
        proj_ab = a + t_ab * ab
        proj_bc = b + t_bc * bc
        dist_ab = np.linalg.norm(p - proj_ab)
        dist_bc = np.linalg.norm(p - proj_bc)

        if dist_ab < dist_bc:
            return self.t_values[prev_idx] + t_ab * (
                self.t_values[idx] - self.t_values[prev_idx]
            )
        else:
            return self.t_values[idx] + t_bc * (
                self.t_values[next_idx] - self.t_values[idx]
            )


# Export mapping as JSON for client-side use (JavaScript version needed too)
def export_mapper_config(track_data, output_path):
    """Export the GPS mapping data for the frontend."""
    import json
    with open(output_path, 'w') as f:
        json.dump(track_data['gpsMapping'], f)