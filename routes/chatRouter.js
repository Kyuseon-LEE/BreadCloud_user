const router = require("express").Router();
const chatService = require('../lib/QnA/chatService');

router.get("/chatting", (req, res) => {
   chatService.chatting(req, res);
});


module.exports = router;