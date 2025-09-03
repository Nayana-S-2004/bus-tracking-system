const pool = require('../../../lib/db');
const { predictPosition } = require('../../../lib/interpolation');

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    const { action, timestamp } = req.query;
    
    if (action === 'predicted-position') {
      try {
        const result = await pool.query(`
          SELECT t.*, r.polyline, r.stops 
          FROM trips t 
          JOIN routes r ON t.route_id = r.id 
          WHERE t.id = $1
        `, [id]);

        if (result.rows.length === 0) {
          return res.status(404).json({ error: 'Trip not found' });
        }

        const trip = {
          ...result.rows[0],
          route: {
            polyline: result.rows[0].polyline,
            stops: result.rows[0].stops
          }
        };

        const currentTime = timestamp || new Date().toISOString();
        const position = predictPosition(trip, currentTime);

        res.status(200).json({
          tripId: id,
          timestamp: currentTime,
          position: { lat: position[0], lng: position[1] }
        });
      } catch (error) {
        console.error('Predicted position error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    } else {
      res.status(400).json({ error: 'Invalid action' });
    }
  } else if (req.method === 'POST') {
    const { action, stopId, delay, position } = req.body;
    
    if (action === 'manual-update') {
      try {
        let updateQuery, updateParams;
        
        if (delay !== undefined && stopId) {
          // Update delay for specific stop
          updateQuery = `
            UPDATE trips 
            SET delays = COALESCE(delays, '{}'::jsonb) || $1::jsonb 
            WHERE id = $2 
            RETURNING *
          `;
          updateParams = [JSON.stringify({ [stopId]: delay }), id];
        } else if (position) {
          // For position updates, we could store in a separate table or update delays
          // For simplicity, we'll just return success
          return res.status(200).json({ success: true, message: 'Position update received' });
        } else {
          return res.status(400).json({ error: 'Invalid update data' });
        }

        const result = await pool.query(updateQuery, updateParams);
        res.status(200).json(result.rows[0]);
      } catch (error) {
        console.error('Manual update error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    } else {
      res.status(400).json({ error: 'Invalid action' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}