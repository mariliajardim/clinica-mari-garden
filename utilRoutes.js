const express = require('express');
const { findAddress, findWeather } = require('../controllers/utilController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/cep/:cep', findAddress);
router.get('/weather', findWeather);

module.exports = router;
