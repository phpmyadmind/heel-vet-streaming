
import express from 'express'
import bcrypt from 'bcryptjs'
import getPool from '../config/database.js'
import { authenticateToken, requireRole } from '../middleware/auth.js'

const router = express.Router()

// Obtener todos los usuarios
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const pool = getPool()
    const { rol } = req.query
    let query = 'SELECT id, identificacion, nombre, ciudad, email, rol, eventoId, cargo FROM users'
    const params = []
    
    if (rol) {
      query += ' WHERE rol = ?'
      params.push(rol)
    }
    
    const [users] = await pool.execute(query, params)
    res.json(users)
  } catch (error) {
    console.error('Error al obtener usuarios - Detalles:', {
      message: error.message,
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState
    })
    res.status(500).json({ 
      message: 'Error al obtener usuarios',
      details: error.message 
    })
  }
})

// Crear usuario (usado por el admin, similar a admin/register)
router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const pool = getPool()
    const { identificacion, nombre, ciudad, email, password, rol, cargo } = req.body

    // Validaciones
    if (!identificacion || !nombre || !email || !password || !rol) {
        return res.status(400).json({ message: "Todos los campos son requeridos excepto ciudad y cargo." });
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // Obtener evento activo
    const [events] = await pool.execute(
      'SELECT id FROM events WHERE activo = 1 LIMIT 1'
    )
    const eventoId = events.length > 0 ? events[0].id : null

    const [result] = await pool.execute(
      'INSERT INTO users (identificacion, nombre, ciudad, email, password, rol, eventoId, cargo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [identificacion, nombre, ciudad || null, email, hashedPassword, rol, eventoId, cargo || null]
    )

    const [newUser] = await pool.execute(
      'SELECT id, identificacion, nombre, ciudad, email, rol, eventoId, cargo FROM users WHERE id = ?',
      [result.insertId]
    )

    res.status(201).json(newUser[0])
  } catch (error) {
    console.error('Error al crear usuario:', error)
     if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Ya existe un usuario con esa identificación o email.' });
    }
    res.status(500).json({ message: 'Error al crear usuario' })
  }
})

// Editar usuario
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const pool = getPool()
    const { id } = req.params
    const { identificacion, nombre, ciudad, email, password, rol, cargo } = req.body

    let query;
    const params = [identificacion, nombre, ciudad || null, email, rol, cargo || null, id]

    // Si se proporciona password, se hashea y se actualiza
    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 10)
      query = 'UPDATE users SET identificacion = ?, nombre = ?, ciudad = ?, email = ?, password = ?, rol = ?, cargo = ? WHERE id = ?'
      params.splice(4, 0, hashedPassword) // Insertar hashedPassword
    } else {
       query = 'UPDATE users SET identificacion = ?, nombre = ?, ciudad = ?, email = ?, rol = ?, cargo = ? WHERE id = ?'
    }
    
    await pool.execute(query, params)

    const [updatedUser] = await pool.execute(
      'SELECT id, identificacion, nombre, ciudad, email, rol, eventoId, cargo FROM users WHERE id = ?',
      [id]
    )

    res.json(updatedUser[0])
  } catch (error)
 {
    console.error('Error al editar usuario:', error)
     if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Ya existe otro usuario con esa identificación o email.' });
    }
    res.status(500).json({ message: 'Error al editar usuario' })
  }
})

// Eliminar usuario
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const pool = getPool()
    const { id } = req.params
    await pool.execute('DELETE FROM users WHERE id = ?', [id])
    res.json({ message: 'Usuario eliminado' })
  } catch (error) {
    console.error('Error al eliminar usuario:', error)
    res.status(500).json({ message: 'Error al eliminar usuario' })
  }
})

export default router
