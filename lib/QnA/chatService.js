const chatDao = require('./chatDao');

const chatService = {
    chatting: (req, res) => res.render('QnA/chatting'),

    saveChatting: (req, res) => {
        console.log("[chatservice] saveChatting()");

        chatDao.insertMessage(req, res);
    }
}

module.exports = chatService;
