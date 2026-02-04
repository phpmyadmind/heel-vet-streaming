import express from 'express'
import getPool from '../config/database.js'
import { authenticateToken, requireRole } from '../middleware/auth.js'

const router = express.Router()
const pool = getPool();

// GET all agenda items
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const [items] = await pool.execute('SELECT * FROM agendas ORDER BY eventId, time ASC');
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching agenda items', error: error.message });
    }
});

// GET agenda items for a specific event
router.get('/event/:eventId', async (req, res) => {
    try {
        const { eventId } = req.params;
        const [items] = await pool.execute('SELECT * FROM agendas WHERE eventId = ? ORDER BY time ASC', [eventId]);
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching agenda items for event', error: error.message });
    }
});

// POST a new agenda item
router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { eventId, time, title, description } = req.body;
        if (!eventId || !time || !title) {
            return res.status(400).json({ message: 'Event ID, time, and title are required' });
        }
        const [result] = await pool.execute(
            'INSERT INTO agendas (eventId, time, title, description) VALUES (?, ?, ?, ?)',
            [eventId, time, title, description || null]
        );
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (error) {
        res.status(500).json({ message: 'Error creating agenda item', error: error.message });
    }
});

// PUT (update) an agenda item
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { eventId, time, title, description } = req.body;
        if (!eventId || !time || !title) {
            return res.status(400).json({ message: 'Event ID, time, and title are required' });
        }
        await pool.execute(
            'UPDATE agendas SET eventId = ?, time = ?, title = ?, description = ? WHERE id = ?',
            [eventId, time, title, description || null, id]
        );
        res.json({ message: 'Agenda item updated' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating agenda item', error: error.message });
    }
});

// DELETE an agenda item
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM agendas WHERE id = ?', [id]);
        res.json({ message: 'Agenda item deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting agenda item', error: error.message });
    }
});

export default router;
