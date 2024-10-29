const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const app = express();
const homeRouter = require('./routes/homeRouter');
const listRouter = require('./routes/listRouter');
const memberRouter = require('./routes/memberRouter');
const session = require("express-session");
const Memorystore = require('memorystore')(session);
const compression = require('compression');
const {passportConfigure} = require('./config/passportConfigure');
const axios = require('axios');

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

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(session(sessionObj));
passportConfigure(app);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(compression());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', homeRouter);
app.use('/category', listRouter)

app.use('/member', memberRouter);
app.listen(3000);
