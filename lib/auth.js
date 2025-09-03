const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { supabaseAdmin } = require('./supabase')

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 12)
}

const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword)
}

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return null
  }
}

const getUser = async (req) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return null
  
  const decoded = verifyToken(token)
  if (!decoded) return null
  
  const { data } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', decoded.userId)
    .single()
  
  return data
}

module.exports = { hashPassword, verifyPassword, generateToken, verifyToken, getUser }