const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

require('dotenv').config({ path: '.env.local' });

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Auth middleware
const authenticateToken = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return next();
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single();
    req.user = user;
  } catch (error) {
    console.error('Auth error:', error);
  }
  next();
};

// Routes
app.get('/api/routes', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .order('id');
    
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/trips', async (req, res) => {
  try {
    const { date, routeId } = req.query;
    let query = supabase
      .from('trips')
      .select(`
        *,
        routes (
          id, name, polyline, stops
        )
      `)
      .order('start_time');

    if (date) query = query.eq('date', date);
    if (routeId) query = query.eq('route_id', routeId);

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/trips/:id/predicted-position', async (req, res) => {
  try {
    const { id } = req.params;
    const { time } = req.query;
    const currentTime = time || new Date().toISOString();

    const { data: trip, error } = await supabase
      .from('trips')
      .select(`
        *,
        routes (
          id, name, polyline, stops
        )
      `)
      .eq('id', id)
      .single();

    if (error || !trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    // Simple prediction - just return first stop for now
    const firstStop = trip.routes.stops[0];
    res.json({
      tripId: id,
      position: { lat: firstStop.lat, lng: firstStop.lng },
      nextStop: firstStop,
      status: 'en-route'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'student' } = req.body;
    
    const hashedPassword = await bcrypt.hash(password, 12);
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password: hashedPassword,
        role
      })
      .select()
      .single();

    if (error) throw error;

    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/trips', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { route_id, date, start_time, schedule } = req.body;
    const { data, error } = await supabase
      .from('trips')
      .insert({
        route_id,
        date,
        start_time,
        schedule,
        manual_delay_minutes: 0
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/trips/:id/manual-update', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { type, data } = req.body;

    if (type === 'delay') {
      const { data: trip, error } = await supabase
        .from('trips')
        .update({ manual_delay_minutes: data.delay_minutes })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      res.json(trip);
    } else {
      res.status(400).json({ error: 'Invalid update type' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve HTML files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Make sure to create tables in Supabase and run: node scripts/simple-seed.js');
});