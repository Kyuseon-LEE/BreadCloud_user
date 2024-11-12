const router = require("express").Router();
const chatService = require('../lib/QnA/chatService');
const upload = require('../lib/QnA/imgService');

router.get("/chatting", (req, res) => {
   chatService.chatting(req, res);
});
router.post('/saveMessage', upload.single('imageFile'), (req, res) => {
   chatService.saveMessage(req, res);
});
router.post('/joinChatRoom', (req, res) => {
   chatService.joinChatRoom(req, res);
})
router.post('/selectMessage', upload.single('imageFile'), (req, res) => {
   chatService.selectMessage(req, res);
})


module.exports = router;