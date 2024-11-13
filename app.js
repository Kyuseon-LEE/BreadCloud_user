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

const chatRoomsUnreadCount = {};  // 채팅방의 unread count를 저장하는 객체
io.on('connection', (socket) => {
  console.log('클라이언트가 소켓서버에 연결되었습니다!');

  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
    console.log(`joined room: ${roomId}`);
    socket.emit('joinRoom', roomId);
    io.to(roomId).emit('userJoined', { userId: socket.id });

    // 해당 채팅방에 대한 unread count 초기화
    if (!chatRoomsUnreadCount[roomId]) {
      chatRoomsUnreadCount[roomId] = 0;
    }

    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      io.to(roomId).emit('userLeave', { userId: socket.id });
    });
  });

  socket.on('message', (msg) => {
    const { chatRoomId, message, imageUrl, a_id } = msg;
    console.log(`[서버] ${chatRoomId} 에서 받은 메시지:`, message, imageUrl, a_id);

    // 메시지가 들어올 때마다 해당 채팅방의 unread count 증가
    if (chatRoomsUnreadCount[chatRoomId] !== undefined) {
      chatRoomsUnreadCount[chatRoomId]++;
    }

    // 메시지를 해당 채팅방으로 전송
    io.to(chatRoomId).emit('chat message', {
      message: message,
      socketId: socket.id,
      time: new Date().toLocaleString(),
      imageUrl: imageUrl,
      a_id: a_id
    });
  });

  socket.on('disconnect', () => {
    console.log('클라이언트가 연결을 끊었습니다.');
  });

  
});

console.log('process.env: ', process.env);
console.log('process.env.EMAIL_USER: ', process.env.EMAIL_USER);
console.log('process.env.SFTP_HOST: ', process.env.SFTP_HOST);
console.log('process.env.SFTP_PORT: ', process.env.SFTP_PORT);
console.log('process.env.SFTP_USER: ', process.env.SFTP_USER);
console.log('process.env.SFTP_PASSWORD: ', process.env.SFTP_PASSWORD);

// 404 에러 처리 미들웨어
app.use(handle404);

// 500 에러 처리 미들웨어
app.use(handle500);

server.listen(3000, () => {
  console.log("Express와 Socket.io 서버가 3000번 포트에서 실행 중입니다.");
});
