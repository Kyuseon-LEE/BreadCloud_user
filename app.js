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
const tossRouter = require('./routes/tossRouter');
const session = require("express-session");
const Memorystore = require('memorystore')(session);
const compression = require('compression');
const {passportConfigure} = require('./config/passportConfigure');
const axios = require('axios');

const cors = require('cors');
const http = require('http'); 
const socketIo = require('socket.io');
const passportLocalLogin = require('./middlewares/passportLocalLogin');

// session
const maxAge = 1000 * 60 * 30;
const sessionObj = {
  secret: 'green!@#$%^',
  resave: false,
  saveUninitialized: true,
  store: new Memorystore({checkPeriod: maxAge}),
  cookie: {
    maxAge: maxAge,
    serure: false,
  }
};

app.use((req, res, next) => {
  res.locals.loginedMember = req.user;
  next();
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// cors 설정 추가
app.use(cors({
  origin: 'http://localhost:3000', // 허용할 클라이언트의 도메인
  methods: ['GET', 'POST'],
  credentials: true // 쿠키를 포함한 요청을 허용하려면 true로 설정
}));

app.use(session(sessionObj));

passportConfigure(app);


app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended: true}));
app.use(compression());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', homeRouter);
app.use('/category', listRouter)
app.use('/info', infoRouter)
app.use('/QnA', chatRouter)
app.use('/api', tossRouter);


app.use('/member', memberRouter);

//socket.IO connection
const server = http.createServer(app);
const io = socketIo(server, {
  cors : {
    origin: "http://localhost:3000",
    method: ['GET', 'POST'],
  }
}); 

io.on('connection', (socket) => {
    console.log('새로운 사용자 접속');

    socket.on('chat message', (msg) => {
        io.emit('chat message', msg);
        console.log("[server]message", msg);
    });

    socket.on('disconnect', () => {
        console.log('사용자가 접속 종료');
    });
});

server.listen(3000);
