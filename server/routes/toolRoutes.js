const express = require('express');
const router = express.Router();
const Tool = require('../models/Tool');

// GET all tools
router.get('/', async (req, res) => {
    try {
        const tools = await Tool.find();
        res.json(tools);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET specific tool by ID
router.get('/:id', async (req, res) => {
    try {
        const tool = await Tool.findById(req.params.id);
        if (!tool) return res.status(404).json({ message: 'Tool not found' });
        res.json(tool);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;