const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const app = express();
const homeRouter = require('./routes/homeRouter');
const listRouter = require('./routes/listRouter');
const memberRouter = require('./routes/memberRouter');
const chatRouter = require('./routes/chatRouter');
const infoRouter = require('./routes/infoRouter');
const notionRouter = require('./routes/notionRouter');
const searchRouter = require('./routes/searchRouter');
const tossRouter = require('./routes/tossRouter');
const announcementRouter = require('./routes/announcementRouter');

const session = require("express-session");
const Memorystore = require('memorystore')(session);
const compression = require('compression');
const { passportConfigure } = require('./config/passportConfigure');
const axios = require('axios');
const cors = require('cors');
const passportLocalLogin = require('./middlewares/passportLocalLogin');
const multer = require('multer');
const {handle404, handle500} = require('./middlewares/errorHandler');



//socket 설정
const http = require('http');
const { Server } = require('socket.io');

// session 설정
const maxAge = 1000 * 60 * 30;
const sessionObj = {
  name: 'user',
  secret: 'green!@#$%^',
  resave: false,
  saveUninitialized: true,
  store: new Memorystore({ checkPeriod: maxAge }),
  cookie: {
    maxAge: maxAge,
    secure: false 
  }
};

app.use((req, res, next) => {
  res.locals.loginedMember = req.user;
  next();
});

// view engine 설정
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// CORS 설정 수정
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'], // 클라이언트 포트
  methods: ['GET', 'POST'],
  credentials: true, // 쿠키와 인증 정보를 포함한 요청을 허용하려면 true로 설정
}));

app.use(session(sessionObj));
passportConfigure(app);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(compression());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', homeRouter);
app.use('/category', listRouter);
app.use('/info', infoRouter);
app.use('/QnA', chatRouter);
app.use('/api', tossRouter);
app.use('/member', memberRouter);
app.use('/notion', notionRouter);
app.use('/announcement', announcementRouter);
app.use('/search', searchRouter);

// 소켓 서버 설정
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    methods: ['GET', 'POST'],
    credentials: true,
  }
});
io.on('connection', (socket) => {
  console.log('소켓이 연결되었습니다.!');  
  socket.join('chatChatRoom');
  socket.on('newChatRoom', (data) => {
    console.log('새 채팅방 정보:', data);

    io.emit('newChatRoom', data);
  })

  socket.on('joinRoom', (data) => {
    const adminId = data.adminId;  // 관리자 ID (관리자일 경우에만 값이 존재)
    const roomId = data.chatRoomId;
    socket.join(roomId);
    socket.emit('joinRoom', roomId);
    io.to(roomId).emit('userJoined', { userId: socket.id, roomId });

    // 방에 관리자가 이미 존재하는지 확인
    socket.isAdmin = adminId ? true : false;
    let isAdminPresent = false;
    const roomSockets = io.sockets.adapter.rooms.get(roomId);

    if (roomSockets) {
      for (let socketId of roomSockets) {
        const userSocket = io.sockets.sockets.get(socketId);
        if (userSocket.isAdmin) {
          isAdminPresent = true;
          break;
        }
      }
    }
    
    // 관리자가 연결된 경우 다른 유저에게 알림을 표시
    if (socket.isAdmin) {
      socket.broadcast.to(roomId).emit("play join", "관리자가 연결되었습니다.");
    }

    // 방을 떠나는 이벤트
    socket.on('leaveRoom', () => {
      socket.leave(roomId);
      io.to(roomId).emit('상담이 종료되었습니다.', { userId: socket.id });
    });
  });

  // 메시지 이벤트 처리
  socket.on('message', async (msg) => {
    const { chatRoomId, message, imageUrl, a_id } = msg;


    // 특정 채팅방으로 메시지 전송
    io.to(chatRoomId).emit('chat message', {
      message: message,
      socketId: socket.id,
      time: new Date().toLocaleString(),
      imageUrl: imageUrl,
      a_id: a_id
    });

    try {
        // 방의 소켓 정보를 가져옴
        const roomSockets = io.sockets.adapter.rooms.get(chatRoomId);
        let isAdminPresent = false;

        // 방에 관리자가 있는지 확인
        if (roomSockets) {
            for (let socketId of roomSockets) {
                const userSocket = io.sockets.sockets.get(socketId);
                if (userSocket.isAdmin) {
                    isAdminPresent = true;
                    break;
                }
            }
        }

        // 관리자가 없는 경우에만 봇 응답 생성
        if (!isAdminPresent) {
            const botResponse = await generateBotResponse(msg);
            io.to(chatRoomId).emit('bot message', {
                message: botResponse,
            });
        } else {
            console.log("관리자가 방에 있으므로 봇 응답을 보내지 않습니다.");
        }
    } catch (error) {
        console.error('봇 응답 생성 중 오류:', error);

        // 에러 메시지를 클라이언트로 전송
        io.to(chatRoomId).emit('bot message', {
            message: '챗봇 응답 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        });
    }

    // 관리자가 방에 없을 경우에만 count 알림 전송
    const roomSockets = io.sockets.adapter.rooms.get(chatRoomId);
    let isAdminPresent = false;

    if (roomSockets) {
      for (let socketId of roomSockets) {
        const userSocket = io.sockets.sockets.get(socketId);
        if (userSocket.isAdmin) {
          isAdminPresent = true;
          break;
        }
      }
    }

    if (!isAdminPresent) {
      io.to('chatChatRoom').emit('count', {
        chatRoomId: chatRoomId,
        senderId: socket.id,
        message: message,
        a_id: a_id
      });
    }

  });

  // 사용자 연결 해제 처리
  socket.on('disconnect', () => {
    console.log('클라이언트가 연결을 끊었습니다.');
  });
});

async function generateBotResponse(msg) {
  let message = msg.message;
  let chatRoomId = msg.chatRoomId;
  let imageUrl = msg.imageUrl;
  
  if (!message.trim()) {
    return '메시지를 입력하세요!';
  }

  const validMessage = /^[A-Za-z0-9가-힣\s!@#%^&*()_+={}\[\]:;,.?~<>|\\/-]+$/;
  if (!validMessage.test(message)) {
    return '특수기호나 숫자가 포함된 메시지는 정상적으로 처리되지 않을 수 있습니다. 다시 입력해 주세요.';
  }
  if(imageUrl) {
    return '죄송합니다. 챗봇은 이미지를 인식하지 못합니다.관리자 연결을 기다려주세요.';
  }

  try {
    // 서버로 메시지를 보내고 봇의 응답을 받는 비동기 처리
    const res = await axios.post('http://localhost:3000/QnA/getBotMessage', { message, chatRoomId });
    console.log("봇 메시지 가져오기 성공!", res.data.BOT_RES_MESSAGE);

    return res.data.BOT_RES_MESSAGE; // 봇 응답 반환

  } catch (err) {
    console.log("봇 메시지 가져오기에 실패!", err);
    return '챗봇 응답을 받는 데 실패했습니다. 다시 시도해 주세요.';
  }
}



// 404 에러 처리 미들웨어
app.use(handle404);

// 500 에러 처리 미들웨어
app.use(handle500);

server.listen(3000, () => {
  console.log("Express와 Socket.io 서버가 3000번 포트에서 실행 중입니다.");
});
