const { zonedTimeToUtc, utcToZonedTime } = require('date-fns-tz');

// Calculate distance between two lat/lng points using Haversine formula
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Earth's radius in meters
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lng2-lng1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
}

// Find position along polyline based on distance ratio
function interpolatePosition(polyline, ratio) {
  if (ratio <= 0) return polyline[0];
  if (ratio >= 1) return polyline[polyline.length - 1];

  // Calculate total distance
  let totalDistance = 0;
  const segments = [];
  for (let i = 0; i < polyline.length - 1; i++) {
    const dist = calculateDistance(
      polyline[i][0], polyline[i][1],
      polyline[i + 1][0], polyline[i + 1][1]
    );
    segments.push({ start: polyline[i], end: polyline[i + 1], distance: dist });
    totalDistance += dist;
  }

  // Find target distance
  const targetDistance = totalDistance * ratio;
  let currentDistance = 0;

  // Find segment containing target distance
  for (const segment of segments) {
    if (currentDistance + segment.distance >= targetDistance) {
      const segmentRatio = (targetDistance - currentDistance) / segment.distance;
      return [
        segment.start[0] + (segment.end[0] - segment.start[0]) * segmentRatio,
        segment.start[1] + (segment.end[1] - segment.start[1]) * segmentRatio
      ];
    }
    currentDistance += segment.distance;
  }

  return polyline[polyline.length - 1];
}

// Predict bus position based on schedule and current time
function predictPosition(trip, currentTime, timezone = 'Asia/Kolkata') {
  const { route, schedule, delays = {} } = trip;
  
  // Convert current time to local timezone
  const localTime = utcToZonedTime(new Date(currentTime), timezone);
  const currentMinutes = localTime.getHours() * 60 + localTime.getMinutes();

  // Find current segment in schedule
  let currentSegment = null;
  for (let i = 0; i < schedule.length - 1; i++) {
    const startTime = schedule[i].time + (delays[schedule[i].stopId] || 0);
    const endTime = schedule[i + 1].time + (delays[schedule[i + 1].stopId] || 0);
    
    if (currentMinutes >= startTime && currentMinutes <= endTime) {
      currentSegment = {
        start: schedule[i],
        end: schedule[i + 1],
        startTime,
        endTime
      };
      break;
    }
  }

  if (!currentSegment) {
    // Before first stop or after last stop
    if (currentMinutes < schedule[0].time) {
      return route.polyline[0]; // At first stop
    }
    return route.polyline[route.polyline.length - 1]; // At last stop
  }

  // Calculate progress ratio within current segment
  const segmentDuration = currentSegment.endTime - currentSegment.startTime;
  const elapsed = currentMinutes - currentSegment.startTime;
  const timeRatio = Math.max(0, Math.min(1, elapsed / segmentDuration));

  // Find polyline indices for current segment stops
  const startStopIndex = route.stops.findIndex(s => s.id === currentSegment.start.stopId);
  const endStopIndex = route.stops.findIndex(s => s.id === currentSegment.end.stopId);
  
  // Get polyline segment between stops
  const segmentPolyline = route.polyline.slice(startStopIndex, endStopIndex + 1);
  
  return interpolatePosition(segmentPolyline, timeRatio);
}

module.exports = { predictPosition, interpolatePosition, calculateDistance };