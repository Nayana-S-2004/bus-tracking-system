const { supabaseAdmin } = require('../../lib/supabase')
const { getUser } = require('../../lib/auth')

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const { date, routeId } = req.query
    
    try {
      let query = supabaseAdmin
        .from('trips')
        .select(`
          *,
          routes (
            id, name, polyline, stops
          )
        `)
        .order('start_time')

      if (date) query = query.eq('date', date)
      if (routeId) query = query.eq('route_id', routeId)

      const { data: trips, error } = await query
      if (error) throw error
      
      res.status(200).json(trips)
    } catch (error) {
      console.error('Trips GET error:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  } else if (req.method === 'POST') {
    const user = await getUser(req)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' })
    }

    const { route_id, date, start_time, schedule } = req.body
    if (!route_id || !date || !start_time || !schedule) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    try {
      const { data: trip, error } = await supabaseAdmin
        .from('trips')
        .insert({
          route_id,
          date,
          start_time,
          schedule,
          manual_delay_minutes: 0
        })
        .select()
        .single()

      if (error) throw error
      res.status(201).json(trip)
    } catch (error) {
      console.error('Trips POST error:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}