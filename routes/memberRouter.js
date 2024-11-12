const express = require('express');
const memberController = require('../lib/member/memberController');
const passportLocalLogin = require('../middlewares/passportLocalLogin');
const passport = require("passport");
const router = require("express").Router();
const upload = require('../middlewares/upload');
const req =require('express/lib/request');
// const uploadLocal = require('../middlewares/uploadLocal');

router.get('/signup_form', memberController.signupForm);
// router.post('/id_confirm', (req, res, next) => {
//     console.log('req: ', req);
//     const m_id = req.body.m_id; 

//     console.log("router M_id : ", m_id);
//     upload.UPLOAD_PROFILE_IMG(m_id)(req, res, next);  
// }, memberController.idConfirm);
router.post('/id_confirm', upload.UPLOAD_PROFILE_IMG(req.body.m_id), memberController.idConfirm);
router.get('/login', memberController.login);
router.post('/login_confirm', passportLocalLogin);
router.get('/signout_confirm', memberController.signoutConfirm);
router.get('/modify_form', memberController.modifyForm);
router.post('/modify_confirm', memberController.modifyConfirm);
router.post('/delete_confirm', memberController.deleteConfirm);
router.post('/auth/kakao/unlink', memberController.kakaoDelete);
router.get('/password_check', memberController.passwordCheck);
router.post('/pwcheck_confirm', memberController.pwcheckConfirm);
router.post('/pwchange_confirm', memberController.pwchangeConfirm);
router.post('/kakao_signup_confirm', memberController.kakaoSignupConfirm);
router.post('/google_signup_confirm', memberController.googleSignupConfirm);
router.post('/auth/google/unlink', memberController.googleDelete);
router.post('/check_nickname', memberController.checkNickname);
router.get('/id_find_form', memberController.idFindForm);
router.post('/id_find_confirm', memberController.idFindConfirm);
router.get('/pw_find_form', memberController.pwFindForm);
router.post('/pw_find_confirm', memberController.pwFindConfirm);
router.get('/pw_sendmail', memberController.pwSendmail);

module.exports = router;