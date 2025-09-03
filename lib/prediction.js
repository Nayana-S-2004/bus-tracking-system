const { zonedTimeToUtc, utcToZonedTime } = require('date-fns-tz')

// Calculate distance between two lat/lng points using Haversine formula
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371000 // Earth's radius in meters
  const φ1 = lat1 * Math.PI/180
  const φ2 = lat2 * Math.PI/180
  const Δφ = (lat2-lat1) * Math.PI/180
  const Δλ = (lng2-lng1) * Math.PI/180

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))

  return R * c
}

// Interpolate position along polyline based on progress ratio (0-1)
const interpolatePosition = (polyline, ratio) => {
  if (ratio <= 0) return polyline[0]
  if (ratio >= 1) return polyline[polyline.length - 1]

  // Calculate cumulative distances
  let totalDistance = 0
  const segments = []
  for (let i = 0; i < polyline.length - 1; i++) {
    const dist = calculateDistance(
      polyline[i][0], polyline[i][1],
      polyline[i + 1][0], polyline[i + 1][1]
    )
    segments.push({ start: polyline[i], end: polyline[i + 1], distance: dist })
    totalDistance += dist
  }

  // Find target distance and interpolate
  const targetDistance = totalDistance * ratio
  let currentDistance = 0

  for (const segment of segments) {
    if (currentDistance + segment.distance >= targetDistance) {
      const segmentRatio = (targetDistance - currentDistance) / segment.distance
      return [
        segment.start[0] + (segment.end[0] - segment.start[0]) * segmentRatio,
        segment.start[1] + (segment.end[1] - segment.start[1]) * segmentRatio
      ]
    }
    currentDistance += segment.distance
  }

  return polyline[polyline.length - 1]
}

// Main prediction function
const predictBusPosition = (trip, route, currentTime, timezone = 'Asia/Kolkata') => {
  const { schedule, manual_delay_minutes = 0 } = trip
  
  // Convert current time to local timezone and get minutes since midnight
  const localTime = utcToZonedTime(new Date(currentTime), timezone)
  const currentMinutes = localTime.getHours() * 60 + localTime.getMinutes()
  
  // Apply manual delay to all scheduled times
  const adjustedSchedule = schedule.map(s => ({
    ...s,
    arrival_time: s.arrival_time + manual_delay_minutes
  }))
  
  // Check if trip hasn't started
  if (currentMinutes < adjustedSchedule[0].arrival_time) {
    return {
      tripId: trip.id,
      position: { lat: route.stops[0].lat, lng: route.stops[0].lng },
      nextStop: route.stops[0],
      status: 'not-departed'
    }
  }
  
  // Check if trip is completed
  const lastSchedule = adjustedSchedule[adjustedSchedule.length - 1]
  if (currentMinutes > lastSchedule.arrival_time) {
    const lastStop = route.stops.find(s => s.id === lastSchedule.stopId)
    return {
      tripId: trip.id,
      position: { lat: lastStop.lat, lng: lastStop.lng },
      nextStop: null,
      status: 'completed'
    }
  }
  
  // Find current segment between two stops
  let currentSegment = null
  for (let i = 0; i < adjustedSchedule.length - 1; i++) {
    const startTime = adjustedSchedule[i].arrival_time
    const endTime = adjustedSchedule[i + 1].arrival_time
    
    if (currentMinutes >= startTime && currentMinutes <= endTime) {
      currentSegment = {
        start: adjustedSchedule[i],
        end: adjustedSchedule[i + 1],
        startTime,
        endTime
      }
      break
    }
  }
  
  if (!currentSegment) {
    // At a stop
    const currentStop = adjustedSchedule.find(s => 
      Math.abs(currentMinutes - s.arrival_time) <= 2 // Within 2 minutes
    )
    if (currentStop) {
      const stop = route.stops.find(s => s.id === currentStop.stopId)
      return {
        tripId: trip.id,
        position: { lat: stop.lat, lng: stop.lng },
        nextStop: route.stops[route.stops.findIndex(s => s.id === stop.id) + 1] || null,
        status: 'arrived'
      }
    }
  }
  
  // Calculate progress between stops
  const segmentDuration = currentSegment.endTime - currentSegment.startTime
  const elapsed = currentMinutes - currentSegment.startTime
  const timeRatio = Math.max(0, Math.min(1, elapsed / segmentDuration))
  
  // Find polyline indices for current segment
  const startStopIndex = route.stops.findIndex(s => s.id === currentSegment.start.stopId)
  const endStopIndex = route.stops.findIndex(s => s.id === currentSegment.end.stopId)
  
  // Get polyline segment between stops
  const segmentPolyline = route.polyline.slice(startStopIndex, endStopIndex + 1)
  const position = interpolatePosition(segmentPolyline, timeRatio)
  
  const nextStop = route.stops.find(s => s.id === currentSegment.end.stopId)
  const eta = currentSegment.endTime
  
  return {
    tripId: trip.id,
    position: { lat: position[0], lng: position[1] },
    nextStop: { ...nextStop, eta },
    status: manual_delay_minutes > 0 ? 'delayed' : 'en-route'
  }
}

module.exports = { calculateDistance, interpolatePosition, predictBusPosition }