const router = require("express").Router();
const chatService = require('../lib/QnA/chatService');
const { CHAT_IMG_UPLOAD } = require('../middlewares/upload');

router.get("/chatting", (req, res) => {
   chatService.chatting(req, res);
});

router.post('/saveMessage', CHAT_IMG_UPLOAD(), chatService.saveMessage);
router.post('/joinChatRoom', CHAT_IMG_UPLOAD(), chatService.joinChatRoom);
router.post('/selectMessage', CHAT_IMG_UPLOAD(), chatService.selectMessage);
router.post('/checkCulomn', (req, res) => {
   chatService.checkCulomn(req, res);
})
router.post('/getBotMessage', CHAT_IMG_UPLOAD(), chatService.getBotMessage);

module.exports = router;