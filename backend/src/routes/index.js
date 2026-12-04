const express = require('express');
const aiRoutes = require('./aiRoutes');
const healthRoutes = require('./healthRoutes');
const optionsRoutes = require('./optionsRoutes');
const requestRoutes = require('./requestRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/options', optionsRoutes);
router.use('/requests', requestRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
