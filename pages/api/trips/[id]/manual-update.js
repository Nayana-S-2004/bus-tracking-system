const { supabaseAdmin } = require('../../../../lib/supabase')
const { getUser } = require('../../../../lib/auth')

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const user = await getUser(req)
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }

  const { id } = req.query
  const { type, data } = req.body

  if (!type || !data) {
    return res.status(400).json({ error: 'Missing type or data' })
  }

  try {
    if (type === 'delay') {
      // Update manual delay
      const { data: trip, error } = await supabaseAdmin
        .from('trips')
        .update({ manual_delay_minutes: data.delay_minutes })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      // Log the manual update
      await supabaseAdmin
        .from('manual_updates')
        .insert({
          trip_id: id,
          type: 'delay',
          data: { delay_minutes: data.delay_minutes },
          timestamp: new Date().toISOString()
        })

      res.status(200).json(trip)
    } else if (type === 'position') {
      // Log manual position update
      await supabaseAdmin
        .from('manual_updates')
        .insert({
          trip_id: id,
          type: 'position',
          data: { lat: data.lat, lng: data.lng },
          timestamp: new Date().toISOString()
        })

      res.status(200).json({ success: true, message: 'Position update logged' })
    } else {
      res.status(400).json({ error: 'Invalid update type' })
    }
  } catch (error) {
    console.error('Manual update error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}