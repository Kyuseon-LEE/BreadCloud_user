const express = require("express");
const router = express.Router();
const notionController = require('../lib/notion/notionController');

router.get("/faq", notionController.showNotionPage);

router.post('/getlist', notionController.getList);




module.exports = router;
