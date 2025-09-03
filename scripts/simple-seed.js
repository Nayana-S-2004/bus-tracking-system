const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function seedData() {
  console.log('Seeding sample data...')
  
  try {
    // Insert sample route
    const { data: route, error: routeError } = await supabase
      .from('routes')
      .insert({
        name: 'Campus Express Route 101',
        polyline: [
          [12.9716, 77.5946], // MG Road
          [12.9720, 77.5950],
          [12.9726, 77.5956], // Brigade Road
          [12.9730, 77.5960],
          [12.9736, 77.5966], // Commercial Street
          [12.9740, 77.5970],
          [12.9746, 77.5976], // Shivaji Nagar
          [12.9750, 77.5980],
          [12.9756, 77.5986]  // Cantonment
        ],
        stops: [
          { id: 1, name: 'MG Road Metro', lat: 12.9716, lng: 77.5946, offset_minutes: 0 },
          { id: 2, name: 'Brigade Road', lat: 12.9726, lng: 77.5956, offset_minutes: 5 },
          { id: 3, name: 'Commercial Street', lat: 12.9736, lng: 77.5966, offset_minutes: 10 },
          { id: 4, name: 'Shivaji Nagar', lat: 12.9746, lng: 77.5976, offset_minutes: 15 },
          { id: 5, name: 'Cantonment Station', lat: 12.9756, lng: 77.5986, offset_minutes: 20 }
        ]
      })
      .select()
      .single()

    if (routeError) {
      console.log('Route already exists or error:', routeError.message)
      // Try to get existing route
      const { data: existingRoute } = await supabase
        .from('routes')
        .select('*')
        .limit(1)
        .single()
      
      if (existingRoute) {
        console.log('Using existing route:', existingRoute.name)
        await createSampleTrip(existingRoute.id)
      }
    } else if (route) {
      console.log('Route created:', route.name)
      await createSampleTrip(route.id)
    }

    console.log('Sample data seeded successfully!')
  } catch (error) {
    console.error('Seeding error:', error.message)
  }
}

async function createSampleTrip(routeId) {
  const today = new Date().toISOString().split('T')[0]
  
  const { error } = await supabase
    .from('trips')
    .insert({
      route_id: routeId,
      date: today,
      start_time: '08:00:00',
      schedule: [
        { stopId: 1, arrival_time: 480 }, // 8:00 AM
        { stopId: 2, arrival_time: 485 }, // 8:05 AM
        { stopId: 3, arrival_time: 490 }, // 8:10 AM
        { stopId: 4, arrival_time: 495 }, // 8:15 AM
        { stopId: 5, arrival_time: 500 }  // 8:20 AM
      ],
      manual_delay_minutes: 0
    })

  if (error && !error.message.includes('duplicate')) {
    console.error('Trip creation error:', error.message)
  } else {
    console.log('Sample trip created for today')
  }
}

seedData()