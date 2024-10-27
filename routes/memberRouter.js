// const router = require("express").Router();



// module.exports = router;

const router = require("express").Router();
const express = require('express');
const memberController = require('../lib/member/memberController');
const passportLocalLogin = require('../middlewares/passportLocalLogin');

router.get('/signup_form', memberController.signupForm);
router.post('/id_confirm', memberController.idConfirm);
router.get('/login', memberController.login);
router.post('/login_confirm', passportLocalLogin);
module.exports = router;