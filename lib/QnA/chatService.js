const chatDao = require('./chatDao');

const chatService = {

    chatting: (req, res) => {
        console.log("rendering chatting()");
        
        res.render('QnA/chatting', {loginedMember : req.user.M_ID});
        console.log("loginedMember", req.user.M_ID);
    },

    saveMessage: (req, res) => {
        console.log("[chatservice] saveChatting()");
        const filePath = req.filePath;
        chatDao.insertMessage(req, res);
    },

    joinChatRoom: (req, res) => {
        console.log("[chatService] joinChatRoom()");

        chatDao.joinChatRoom(req, res);
    },

    selectMessage : (req, res) => {
        console.log("[chatService] selectMessage");

        chatDao.selectMessage(req, res);
    },
    checkCulomn : (req, res) => {
        chatDao.checkCulomn(req, res);
    },
    getBotMessage : (req, res) => {
        const filePath = req.filePath;
        chatDao.getBotMessage(req, res);

    }
}

module.exports = chatService;
