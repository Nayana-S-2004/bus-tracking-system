const { predictBusPosition } = require('../lib/prediction')

// Mock trip data for simulation
const mockTrip = {
  id: 1,
  route_id: 1,
  date: new Date().toISOString().split('T')[0],
  start_time: '08:00:00',
  schedule: [
    { stopId: 1, arrival_time: 480 }, // 8:00 AM
    { stopId: 2, arrival_time: 485 }, // 8:05 AM
    { stopId: 3, arrival_time: 490 }, // 8:10 AM
    { stopId: 4, arrival_time: 495 }, // 8:15 AM
    { stopId: 5, arrival_time: 500 }  // 8:20 AM
  ],
  manual_delay_minutes: 2 // 2 minute delay
}

const mockRoute = {
  id: 1,
  name: 'Campus Express Route 101',
  polyline: [
    [12.9716, 77.5946], // MG Road
    [12.9720, 77.5950], // Intermediate point
    [12.9726, 77.5956], // Brigade Road
    [12.9730, 77.5960], // Intermediate point
    [12.9736, 77.5966], // Commercial Street
    [12.9740, 77.5970], // Intermediate point
    [12.9746, 77.5976], // Shivaji Nagar
    [12.9750, 77.5980], // Intermediate point
    [12.9756, 77.5986]  // Cantonment
  ],
  stops: [
    { id: 1, name: 'MG Road Metro', lat: 12.9716, lng: 77.5946 },
    { id: 2, name: 'Brigade Road', lat: 12.9726, lng: 77.5956 },
    { id: 3, name: 'Commercial Street', lat: 12.9736, lng: 77.5966 },
    { id: 4, name: 'Shivaji Nagar', lat: 12.9746, lng: 77.5976 },
    { id: 5, name: 'Cantonment Station', lat: 12.9756, lng: 77.5986 }
  ]
}

function formatTime(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

async function simulate() {
  console.log('🚌 Starting Bus Position Simulation')
  console.log('=====================================')
  console.log(`Route: ${mockRoute.name}`)
  console.log(`Trip ID: ${mockTrip.id}`)
  console.log(`Manual Delay: ${mockTrip.manual_delay_minutes} minutes`)
  console.log('')

  // Simulate positions every minute from 7:55 AM to 8:25 AM
  for (let minutes = 475; minutes <= 505; minutes++) {
    const timeStr = formatTime(minutes)
    
    // Create timestamp for simulation
    const today = new Date()
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    const timestamp = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, mins)
    
    // Predict bus position
    const prediction = predictBusPosition(mockTrip, mockRoute, timestamp.toISOString())
    
    console.log(`⏰ ${timeStr} | Status: ${prediction.status.toUpperCase()}`)
    console.log(`   📍 Position: [${prediction.position.lat.toFixed(6)}, ${prediction.position.lng.toFixed(6)}]`)
    
    if (prediction.nextStop) {
      console.log(`   🎯 Next Stop: ${prediction.nextStop.name}`)
      if (prediction.nextStop.eta) {
        console.log(`   ⏱️  ETA: ${formatTime(prediction.nextStop.eta)}`)
      }
    }
    
    console.log('')
    
    // Wait 500ms before next simulation step
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  
  console.log('✅ Simulation complete!')
  console.log('\nTo test with real API:')
  console.log('1. Start the development server: npm run dev')
  console.log('2. Seed the database: npm run seed')
  console.log('3. Visit http://localhost:3000')
}

// Run simulation if called directly
if (require.main === module) {
  simulate().catch(console.error)
}

module.exports = { simulate }