const router = require("express").Router();
const chatService = require('../lib/QnA/chatService');
const upload = require('../lib/QnA/imgService');

router.get("/chatting", (req, res) => {
   chatService.chatting(req, res);
});
router.post('/saveChatting', upload.single('file'), (req, res) => {
   chatService.saveChatting(req, res);
})


module.exports = router;