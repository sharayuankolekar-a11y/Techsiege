const express = require('express');
const aiRoutes = require('./aiRoutes');
const authRoutes = require('./authRoutes');
const healthRoutes = require('./healthRoutes');
const knowledgeRoutes = require('./knowledgeRoutes');
const optionsRoutes = require('./optionsRoutes');
const requestRoutes = require('./requestRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/options', optionsRoutes);
router.use('/requests', requestRoutes);
router.use('/ai', aiRoutes);
router.use('/knowledge', knowledgeRoutes);

module.exports = router;
