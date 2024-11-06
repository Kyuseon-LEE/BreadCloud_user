const express = require('express');
const tossController = require('../lib/toss/tossController');
const router = express.Router();

router.post('/toss-pay', (req, res, next) => {
    next();
}, tossController.initiatePayment);


router.get('/success', (req, res) => {
    const orderId = req.query.orderId;
    const amount = req.query.amount;

    res.render('info/success', { orderId, amount });
});

module.exports = router;
