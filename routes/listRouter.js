const express = require('express')
const listService = require('../lib/list/listService');
const Criteria = require('../lib/pagination/criteria');
const pageMaker = require('../lib/pagination/pageMaker');
const createPageMaker = require('../lib/pagination/pageMaker');
const router = express.Router();

router.get('/bread', (req, res) => {
    console.log('/bread');
    listService.bread(req, res);
});

router.get('/bread_list', (req, res) => {
    console.log("Get bread List()");
    
    const pageNum = parseInt(req.query.pageNum) || 1;
    const amount = parseInt(req.query.amount) || 4;

    // listService로 pageNum과 amount를 전달하여 데이터 요청
    listService.getBreadList(req, res, pageNum, amount);
});

router.get('/cake', (req, res) => {
    console.log('/cake')
    listService.cake(req, res);
});

router.get('/cake_list', (req, res) => {
    console.log("Get cake List()");

    const pageNum = parseInt(req.query.pageNum) || 1;
    const amount = parseInt(req.query.amount) || 4;

    // listService로 pageNum과 amount를 전달하여 데이터 요청
    listService.getCakeList(req, res, pageNum, amount);
});

router.get('/sandwich', (req, res) => {
    console.log('/sandwich')
    listService.sandwich(req, res);
});
router.get('/sandwich_list', (req, res) => {
    console.log("Get sandwich List()");

    const pageNum = parseInt(req.query.pageNum) || 1;
    const amount = parseInt(req.query.amount) || 4;

    // listService로 pageNum과 amount를 전달하여 데이터 요청
    listService.getSandwichList(req, res, pageNum, amount);
});


module.exports = router;