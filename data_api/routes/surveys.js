import express from 'express'
import getPool from '../config/database.js'
import { authenticateToken, requireRole } from '../middleware/auth.js'

const router = express.Router()
const pool = getPool();

// GET all survey responses (for admin)
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const [responses] = await pool.execute(`
            SELECT sr.*, u.nombre as userNombre 
            FROM survey_responses sr
            LEFT JOIN users u ON sr.userId = u.id
            ORDER BY sr.createdAt DESC
        `);
        res.json(responses);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching survey responses', error: error.message });
    }
});

// POST a new survey response
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { eventId, feedback } = req.body;
        const userId = req.user.id;
        if (!feedback) {
            return res.status(400).json({ message: 'Feedback is required' });
        }
        const [result] = await pool.execute(
            'INSERT INTO survey_responses (userId, eventId, feedback) VALUES (?, ?, ?)',
            [userId, eventId || null, feedback]
        );
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (error) {
        res.status(500).json({ message: 'Error submitting survey response', error: error.message });
    }
});

export default router;
