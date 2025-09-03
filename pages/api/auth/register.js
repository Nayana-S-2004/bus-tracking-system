const { supabaseAdmin } = require('../../../lib/supabase')
const { hashPassword, generateToken } = require('../../../lib/auth')

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { name, email, password, role = 'student' } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  try {
    // Check if user exists
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' })
    }

    // Create user
    const hashedPassword = await hashPassword(password)
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert({
        name,
        email,
        password: hashedPassword,
        role
      })
      .select()
      .single()

    if (error) throw error

    const token = generateToken(user.id, user.role)
    
    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}