-- Bus Tracking System Database Schema
-- Run this in Supabase SQL Editor

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'student',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create routes table
CREATE TABLE IF NOT EXISTS routes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  polyline JSONB NOT NULL,
  stops JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create trips table
CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  route_id INTEGER REFERENCES routes(id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  schedule JSONB NOT NULL,
  manual_delay_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create manual_updates table
CREATE TABLE IF NOT EXISTS manual_updates (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER REFERENCES trips(id),
  type VARCHAR(50) NOT NULL,
  data JSONB NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);