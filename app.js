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
const tossRouter = require('./routes/tossRouter');
<<<<<<< HEAD
const socketServer = require('./socketServer.js');

=======
>>>>>>> 07834c912c0d0d6e97a6428d1f004a02c2f43b2a
const session = require("express-session");
const Memorystore = require('memorystore')(session);
const compression = require('compression');
const { passportConfigure } = require('./config/passportConfigure');
const axios = require('axios');
const cors = require('cors');
const passportLocalLogin = require('./middlewares/passportLocalLogin');

// session 설정
const maxAge = 1000 * 60 * 30;
const sessionObj = {
  secret: 'green!@#$%^',
  resave: false,
  saveUninitialized: true,
  store: new Memorystore({ checkPeriod: maxAge }),
  cookie: {
    maxAge: maxAge,
    secure: false,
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
  origin: 'http://localhost:3000', // 클라이언트 포트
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
app.use('/category', listRouter)
app.use('/info', infoRouter)
app.use('/QnA', chatRouter)
app.use('/api', tossRouter);
app.use('/member', memberRouter);
app.use('/notion', notionRouter);

const httpServer = require('http').createServer(app);
socketServer(httpServer);

httpServer.listen(3000, () => {
  console.log("Express와 Socket.io 서버가 3000번 포트에서 실행 중입니다.");
});
<<<<<<< HEAD
=======

io.on('connection', (socket) => {
  console.log('클라이언트가 소켓 서버에 연결되었습니다!');

  // 'chat message' 이벤트 수신
  socket.on('chat message', (msg) => {
    console.log('받은 메시지:', msg);

    io.emit('chat message', msg);
  });

  socket.on('disconnect', () => {
    console.log('사용자가 연결을 끊었습니다.');
  });
});


app.listen(3000);
server.listen(4000, () => {
  console.log('##### 소켓 서버 실행 #####');
});

// server.listen(4000, () => {
//   console.log('##### 소켓 서버 실행 #####');
// });
>>>>>>> 07834c912c0d0d6e97a6428d1f004a02c2f43b2a
