const pool = require('../lib/db');

async function setupDatabase() {
  try {
    // Create tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS routes (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        polyline JSONB NOT NULL,
        stops JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS trips (
        id SERIAL PRIMARY KEY,
        route_id INTEGER REFERENCES routes(id),
        schedule JSONB NOT NULL,
        delays JSONB DEFAULT '{}',
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Insert sample route data
    const routeResult = await pool.query(`
      INSERT INTO routes (name, polyline, stops) 
      VALUES ($1, $2, $3) 
      ON CONFLICT DO NOTHING 
      RETURNING id
    `, [
      'Route 101',
      JSON.stringify([
        [12.9716, 77.5946], // Bangalore coordinates
        [12.9726, 77.5956],
        [12.9736, 77.5966],
        [12.9746, 77.5976],
        [12.9756, 77.5986],
        [12.9766, 77.5996]
      ]),
      JSON.stringify([
        { id: 1, name: 'MG Road', lat: 12.9716, lng: 77.5946 },
        { id: 2, name: 'Brigade Road', lat: 12.9726, lng: 77.5956 },
        { id: 3, name: 'Commercial Street', lat: 12.9736, lng: 77.5966 },
        { id: 4, name: 'Shivaji Nagar', lat: 12.9746, lng: 77.5976 },
        { id: 5, name: 'Cantonment', lat: 12.9756, lng: 77.5986 },
        { id: 6, name: 'Ulsoor', lat: 12.9766, lng: 77.5996 }
      ])
    ]);

    // Insert sample trip
    if (routeResult.rows.length > 0) {
      await pool.query(`
        INSERT INTO trips (route_id, schedule) 
        VALUES ($1, $2) 
        ON CONFLICT DO NOTHING
      `, [
        routeResult.rows[0].id,
        JSON.stringify([
          { stopId: 1, time: 480 }, // 8:00 AM
          { stopId: 2, time: 485 }, // 8:05 AM
          { stopId: 3, time: 490 }, // 8:10 AM
          { stopId: 4, time: 495 }, // 8:15 AM
          { stopId: 5, time: 500 }, // 8:20 AM
          { stopId: 6, time: 505 }  // 8:25 AM
        ])
      ]);
    }

    console.log('Database setup complete!');
  } catch (error) {
    console.error('Database setup error:', error);
  } finally {
    await pool.end();
  }
}

setupDatabase();