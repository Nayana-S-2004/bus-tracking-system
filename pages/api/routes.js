const { supabaseAdmin } = require('../../lib/supabase')
const { getUser } = require('../../lib/auth')

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { data: routes, error } = await supabaseAdmin
        .from('routes')
        .select('*')
        .order('id')

      if (error) throw error
      res.status(200).json(routes)
    } catch (error) {
      console.error('Routes GET error:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  } else if (req.method === 'POST') {
    const user = await getUser(req)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' })
    }

    const { name, polyline, stops } = req.body
    if (!name || !polyline || !stops) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    try {
      const { data: route, error } = await supabaseAdmin
        .from('routes')
        .insert({ name, polyline, stops })
        .select()
        .single()

      if (error) throw error
      res.status(201).json(route)
    } catch (error) {
      console.error('Routes POST error:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}