const express = require('express');
const { getCommunicationOptions } = require('../controllers/optionsController');

const router = express.Router();

router.get('/', getCommunicationOptions);

module.exports = router;
