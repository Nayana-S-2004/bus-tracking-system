const { supabaseAdmin } = require('../../../../lib/supabase')
const { predictBusPosition } = require('../../../../lib/prediction')

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { id } = req.query
  const { time } = req.query
  const currentTime = time || new Date().toISOString()

  try {
    const { data: trip, error } = await supabaseAdmin
      .from('trips')
      .select(`
        *,
        routes (
          id, name, polyline, stops
        )
      `)
      .eq('id', id)
      .single()

    if (error || !trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    const prediction = predictBusPosition(trip, trip.routes, currentTime)
    res.status(200).json(prediction)
  } catch (error) {
    console.error('Predicted position error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}