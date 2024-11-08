const { Server } = require('socket.io');

function socketServer(httpServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: ['http://localhost:3000', 'http://localhost:3001'],
            methods: ['GET', 'POST'],
            credentials: true,
        },
    });

    io.use((socket, next) => {
        const req = socket.request;
        if(req.session && req.session.user) {
            return next();
        }
        return next(new Error('세션정보가 없습니다.'));
    })


    io.on('connection', (socket) => {
        const req = socket.request;
        let userId;

        if(req.session.user) {
            if(req.session.user.M_KAKAO_ID) {
                userId = req.session.user.M_KAKAO_ID;
            } else if (req.session.user.M_GOOGLE_ID) {
                userId = req.session.user.M_GOOGLE_ID;
            } else if(req.session.user.M_ID){
                userId = req.session.user.M_ID
            } else {
                userId = 'unknown'
            }
        }

        console.log(`${userId} 님이 접속했습니다.`);
        
        socket.on('joinRoom', (chatRoomId) => {
            socket.join(chatRoomId);
            console.log(`${userId}님이 채팅방 ${chatRoomId}에 접속하셧습니다.`);
        });

        socket.on('sendMessage', (data) => {
            const { chatRoomId, message, imageFile } = data;
            io.to(chatRoomId).emit('chatMessage', { chatRoomId, message, imageFile });
        });

        socket.on('disconnect', () => {
            console.log(`${userId} 님의 연결이 끊어졌습니다.`);
        });
    });

}

module.exports = socketServer;
