const CLASS_NAME = '[memberController]';
const memberService = require('./memberService');
const statusConfig = require('../../config/statusConfig');
const axios = require('axios');
const multer = require('multer');
const upload = require('../../middlewares/upload');
//const uploadLocal = require('../../middlewares/uploadLocal');


const memberController = {

    signupForm: (req, res) => {
        res.render('member/signup_form', {loginedMember: req.user});
    }, 

    idConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('idConfirm'));

        let post = req.body;
        console.log('post ==>', post);

       let imgPath = req.filePath;

       console.log(CLASS_NAME.concat('imgPath: ', imgPath));     
        let result = await memberService.idConfirm(req);

        console.log('Service Result: ', result);

        if (result === statusConfig.EXIST_ID) {
            res.render('member/error_page');

        } else if (result === statusConfig.JOIN_SUCCESS) {
            res.render('member/signup_success');

        } else if (result === statusConfig.JOIN_FAIL) {
            res.render('member/signup_fail');

        }
        
    },

    login: (req, res) => {
        console.log(CLASS_NAME.concat('login()'));
        res.render('member/login', {loginedMember: req.user});
    }, 

    signoutConfirm: (req, res) => {
        console.log(CLASS_NAME.concat('signoutConfirm()'));

        req.session.destroy(()=> {
            res.redirect('/');
        });

    }, 

    modifyForm: async (req, res) => {
        console.log(CLASS_NAME.concat('modifyForm()'));
        console.log('req.user: ', req.user);

        // 로그인 정보가 없는 경우 로그인 페이지로 리다이렉트
        if (req.user === undefined) {
            res.redirect('/member/signin_form');
            
        } 

        let result = await memberService.modifyForm(req);

        console.log('Service Result: ', result);
            
        res.render('member/modify_form', {loginedMember: result});
        
    }, 

    modifyConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('modifyConfirm()'));

        const {m_id, m_pw, m_nickname, m_gender, m_age, m_mail, m_phone, m_no} = req.body;
        
        let m_profile_img = req.filePath ? req.filePath : '/img/profile_default.png'; // 파일이 업로드된 경우 파일명 저장, 없으면 null

        console.log(CLASS_NAME.concat('req.body: ', {m_id, m_pw, m_nickname, m_gender, m_age, m_mail, m_phone, m_no}));


        const updateData = {
            m_id, 
            m_pw, 
            m_nickname, 
            m_gender, 
            m_age, 
            m_mail, 
            m_phone, 
            m_profile_img, // 업로드된 이미지 파일 경로
            m_no
        };
        console.log(CLASS_NAME.concat('updateData: ', JSON.stringify(updateData, null, 2)));

        if (!m_pw) {
            console.log('No new password provided, using existing password from session.');
            updateData.m_pw = req.user.m_pw; // 세션에 저장된 비밀번호 사용
        }

        console.log('req.user: ', req.user);

        let result = await memberService.modifyConfirm(updateData);

        console.log('Service Result: ', result);

        if (result === statusConfig.MODIFY_FAIL) {
            res.render('member/modify_fail');

        } else if (result === statusConfig.MODIFY_SUCCESS) {
            res.render('member/modify_success', {loginedMember: updateData});

        }
    }, 

    deleteConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('deleteConfirm()'));

        let result = await memberService.deleteConfirm(req);

        console.log('Service Result: ', result);

        if (result === statusConfig.DELETE_FAIL) {
            res.render('member/delete_fail');

        } else if (result === statusConfig.DELETE_SUCCESS) {
            req.session.destroy(() => {
                res.render('member/delete_success');
            });
        }
    }, 

    kakaoDelete: async (req, res) => {
        console.log(CLASS_NAME.concat('kakaoDelete()'));
        // console.log(CLASS_NAME.concat('req.headers: ', JSON.stringify(req.headers, null, 2)));
        console.log(CLASS_NAME.concat('Session Data: ', JSON.stringify(req.session.user, null, 2)));
        
        const accessToken = req.session.user.accessToken;
        const kakaoId = req.session.user.kakaoId;

        console.log(CLASS_NAME.concat('accessToken: ', accessToken));

        let result = await memberService.kakaoDelete(accessToken, kakaoId);

        console.log('Service Result: ', result);

        if (result === statusConfig.KAKAO_DELETE_FAIL) {
            res.render('member/kakao_delete_fail');

        } else if (result === statusConfig.KAKAO_DELETE_SUCCESS) {
            req.session.destroy(() => {
                res.render('member/kakao_delete_success');
            });
        }
    }, 

    passwordCheck: (req, res) => {
        console.log(CLASS_NAME.concat('passwordCheck()'));
        res.render('member/password_check', {loginedMember: req.user});
    }, 

    pwcheckConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('pwcheckConfirm()'));

        const {currentPassword, m_no} = req.body;

        let result = await memberService.pwcheckConfirm({currentPassword, m_no});

        console.log('Service Result: ', result);

        if (result === statusConfig.PASSWORD_CHECK_FAIL) {
            res.render('member/pwcheck_fail');

        } else if (result === statusConfig.PASSWORD_CHECK_SUCCESS) {
            res.render('member/pwchange_form', {loginedMember: req.user});
            
        }
    }, 

    pwchangeConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('pwchangeConfirm()'));
        // console.log('req.user.M_PW: ', req.user.M_PW);

        const newPw = req.body.m_new_pw;
        const userId = req.user.M_ID;
        console.log('req: ', req);
        console.log('userId: ', userId);
        console.log('newPw: ', newPw);

        // 세션에서 현재 비밀번호를 가져옴
        // const currentPw = req.session.m_pw;

        // 비밀번호 확인 로직
        // if (m_new_pw !== m_new_pw_again) {
        //     return res.render('member/pwchange_fail');
        // }

        // if (m_new_pw === currentPw) {
        //     return res.render('member/pwchange_fail');
        // }

        let result = await memberService.pwchangeConfirm(userId, newPw);

        console.log('Service Result: ', result);

        if (result === statusConfig.PASSWORD_CHANGE_FAIL) {
            res.render('member/pwchange_fail');

        } else if (result === statusConfig.PASSWORD_CHANGE_SUCCESS) {
            res.render('member/pwchange_success');
        }
    }, 

    kakaoSignupConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('kakaoSignupConfirm()'));
        console.log('req.user: ', req.user);

        let imgPath = req.filePath || '/img/profile_default.png';

        console.log(CLASS_NAME.concat('imgPath: ', imgPath));
        let result = await memberService.kakaoSignupConfirm(req, imgPath);

        console.log('Service Result: ', result);

        if (result === statusConfig.KAKAO_LOGIN_FAIL) {
            res.render('member/signup_fail');

        } else if (result === statusConfig.KAKAO_LOGIN_SUCCESS) {
            res.render('member/kakao_signup_success');

        }
    }, 

    googleSignupConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('googleSignupConfirm()'));
        console.log('req.user:', req.user);

        let imgPath = req.filePath || '/img/profile_default.png';

        console.log(CLASS_NAME.concat('imgPath: ', imgPath));
        let result = await memberService.googleSignupConfirm(req, imgPath);

        console.log('Service Result: ', result);

        if (result === statusConfig.GOOGLE_LOGIN_FAIL) {
            res.render('member/signup_fail');

        } else if (result === statusConfig.GOOGLE_LOGIN_SUCCESS) {
            res.render('member/google_signup_success');
        }
    }, 

    googleDelete: async (req, res) => {
        console.log(CLASS_NAME.concat('googleDelete()'));
        console.log(CLASS_NAME.concat('Session Data: ', JSON.stringify(req.session.user, null, 2)));
        
        const accessToken = req.session.user.accessToken;
        const googleId = req.session.user.googleId;

        console.log(CLASS_NAME.concat('accessToken: ', accessToken));

        let result = await memberService.googleDelete(accessToken, googleId);

        console.log('Service Result: ', result);

        if (result === statusConfig.GOOGLE_DELETE_FAIL) {
            res.render('member/google_delete_fail');

        } else if (result === statusConfig.GOOGLE_DELETE_SUCCESS) {
            req.session.destroy(() => {
                res.render('member/google_delete_success');
            });
        }

    }, 

    checkNickname: async (req, res) => {
        console.log(CLASS_NAME.concat('checkNickname()'));

        const {nickname} = req.body;

        console.log('req.body: ', req.body);
        console.log('nickname: ', nickname);

        let result = await memberService.checkNickname(nickname);

        console.log('Service Result: ', result);

        if (result === statusConfig.EXIST_NICKNAME) {
            res.json({isAvailable: true});

        } else if (result === statusConfig.NICKNAME_POSSIBILITY) {
            res.json({isAvailable: false});
        } else if (err) {
            console.error('Error in checkNickname: ', err);
            res.status(500).json({error: '닉네임 중복 확인 실패'});
        }
    }, 

    idFindForm: async (req, res) => {
        console.log(CLASS_NAME.concat('idFindForm()'));
        res.render('member/id_find_form', {loginedMember: req.user});

    }, 

    idFindConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('idFindConfirm()'));

        const {nickname, mail} = req.body;

        console.log('req.body: ', req.body);
        console.log('nickname: ', nickname);
        console.log('mail: ', mail);

        let result = await memberService.idFindConfirm(nickname, mail);

        console.log('Service Result: ', result);

        if (result) {
            res.json({memberId: result});

        } 

    }, 

    pwFindForm: async (req, res) => {
        console.log(CLASS_NAME.concat('pwFindForm()'));
        res.render('member/pw_find_form', {loginedMember: req.user});

    }, 

    pwFindConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('pwFindConfirm()'));

        const {id, mail} = req.body;

        console.log('req.body: ', req.body);
        console.log('id: ', id);
        console.log('mail: ', mail);

        let result = await memberService.pwFindConfirm(id, mail);

        console.log('Service Result: ', result);

        // 비밀번호 찾기 성공 시
        if (result === statusConfig.MAIL_SEND_SUCCESS) {
            // 성공 상태와 메시지를 JSON으로 응답
            return res.json({
                status: 'success', 
                message: '임시 비밀번호가 이메일로 발송되었습니다.'
            });
            //res.render('member/pw_sendmail');   이메일 발송 성공 화면
        }
        // 비밀번호 찾기 실패 시
        else if (result === statusConfig.MAIL_SEND_FAIL) {
            return res.json({
                status: 'fail', 
                message: '일치하는 회원 정보가 없습니다.'
            });
            //res.render('member/member_check_fail');   일치하는 정보 없음 화면
        }
        // 기타 상황 처리
        return res.json({
            status: 'error', 
            message: '알 수 없는 오류가 발생했습니다.'
        });

        // if (result) {
        //     res.render('member/member_check_fail');
        //, { message: result.message }
        //, { message: result.message }
        // }

    }, 

    pwSendmail: (req, res) => {
        console.log(CLASS_NAME.concat('pwSendmail()'));
        res.render('member/pw_sendmail', {loginedMember: req.user});
    },

    membershipPage: (req, res) => {
        console.log(CLASS_NAME.concat('membershipPage()'));
        memberService.getMembershipInfo(req)
            .then(data => {
                if (data !== null) {
                    console.log(data);
                    res.render('member/membership', {loginedMember: req.user, grade:data.grade, total:data.totalAmount});
                } else {
                    res.render('member/error');
                }

            })
            .catch(err => {
                console.log(err);

            });

    }

}

module.exports = memberController;