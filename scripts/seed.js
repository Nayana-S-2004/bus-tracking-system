const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function createTables() {
  console.log('Tables should be created manually in Supabase Dashboard...')
  console.log('Go to your Supabase project > SQL Editor and run:')
  console.log(`
-- Create tables
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'student',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS routes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  polyline JSONB NOT NULL,
  stops JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  route_id INTEGER REFERENCES routes(id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  schedule JSONB NOT NULL,
  manual_delay_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS manual_updates (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER REFERENCES trips(id),
  type VARCHAR(50) NOT NULL,
  data JSONB NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);`)
}

async function seedData() {
  console.log('Seeding data...')
  
  // Insert sample route
  const { data: route } = await supabase
    .from('routes')
    .insert({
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
        { id: 1, name: 'MG Road Metro', lat: 12.9716, lng: 77.5946, offset_minutes: 0 },
        { id: 2, name: 'Brigade Road', lat: 12.9726, lng: 77.5956, offset_minutes: 5 },
        { id: 3, name: 'Commercial Street', lat: 12.9736, lng: 77.5966, offset_minutes: 10 },
        { id: 4, name: 'Shivaji Nagar', lat: 12.9746, lng: 77.5976, offset_minutes: 15 },
        { id: 5, name: 'Cantonment Station', lat: 12.9756, lng: 77.5986, offset_minutes: 20 }
      ]
    })
    .select()
    .single()

  if (route) {
    // Insert sample trip for today
    const today = new Date().toISOString().split('T')[0]
    await supabase
      .from('trips')
      .insert({
        route_id: route.id,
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

    console.log('Sample route and trip created!')
  }
}

async function main() {
  try {
    createTables()
    console.log('\nAfter creating tables manually, run this script again to seed data...')
    
    // Check if tables exist by trying to insert data
    await seedData()
    console.log('Database setup complete!')
  } catch (error) {
    console.error('Setup error:', error)
    console.log('\nPlease create the tables manually in Supabase first!')
  }
}

main()