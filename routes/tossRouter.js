// routes/tossRoutes.js
const express = require('express');
const tossController = require('../lib/toss/tossController');
const router = express.Router();

router.post('/toss-pay', tossController.initiatePayment);
router.get('/toss/success', tossController.successPayment);
router.get('/toss/fail', tossController.failPayment);
router.post('/toss/confirm-payment', tossController.confirmPayment);

module.exports = router;
