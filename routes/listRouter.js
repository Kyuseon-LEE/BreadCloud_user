const express = require('express')
const listService = require('../lib/list/listService');
const router = express.Router();

router.get('/bread', (req, res) => {
    console.log('/bread')
    listService.bread(req, res);
});

router.get('/cake', (req, res) => {
    console.log('/cake')
    listService.cake(req, res);
});

router.get('/sandwich', (req, res) => {
    console.log('/sandwich')
    listService.sandwich(req, res);
});



module.exports = router;