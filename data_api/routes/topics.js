import express from 'express'
import getPool from '../config/database.js'
import { authenticateToken, requireRole } from '../middleware/auth.js'

const router = express.Router()
const pool = getPool();

// GET all topics
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const [items] = await pool.execute('SELECT * FROM topics ORDER BY eventId, title ASC');
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching topics', error: error.message });
    }
});

// GET topics for a specific event
router.get('/event/:eventId', async (req, res) => {
    try {
        const { eventId } = req.params;
        const [items] = await pool.execute('SELECT * FROM topics WHERE eventId = ? ORDER BY title ASC', [eventId]);
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching topics for event', error: error.message });
    }
});

// POST a new topic
router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { eventId, title, description } = req.body;
        if (!eventId || !title) {
            return res.status(400).json({ message: 'Event ID and title are required' });
        }
        const [result] = await pool.execute(
            'INSERT INTO topics (eventId, title, description) VALUES (?, ?, ?)',
            [eventId, title, description || null]
        );
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (error) {
        res.status(500).json({ message: 'Error creating topic', error: error.message });
    }
});

// PUT (update) a topic
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { eventId, title, description } = req.body;
        if (!eventId || !title) {
            return res.status(400).json({ message: 'Event ID and title are required' });
        }
        await pool.execute(
            'UPDATE topics SET eventId = ?, title = ?, description = ? WHERE id = ?',
            [eventId, title, description || null, id]
        );
        res.json({ message: 'Topic updated' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating topic', error: error.message });
    }
});

// DELETE a topic
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM topics WHERE id = ?', [id]);
        res.json({ message: 'Topic deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting topic', error: error.message });
    }
});

export default router;
