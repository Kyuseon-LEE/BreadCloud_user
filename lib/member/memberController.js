const CLASS_NAME = '[memberController]';
const memberService = require('./memberService');
const statusConfig = require('../../config/statusConfig');
const axios = require('axios');


const memberController = {

    signupForm: (req, res) => {
        res.render('member/signup_form', {loginedMember: req.user});
    }, 

    idConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('idConfirm'));
        let post = req.body;
        console.log('post ==>', post);
        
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


        // let result = await memberService.signoutConfirm(req);

        // console.log('Service Result: ', result);

        // if (result === statusConfig.LOGOUT_FAIL) {
        //     res.render('/');
        // } else if (result === statusConfig.LOGOUT_SUCCESS) {
        //     res.render()
        // }

    }, 

    modifyForm: async (req, res) => {
        console.log(CLASS_NAME.concat('modifyForm()'));
        console.log('req.user: ', req.user);
        if (req.user === undefined) {
            res.redirect('/member/signin_form');
            
        } 

        let result = await memberService.modifyForm(req);

        console.log('Service Result: ', result);
            
        res.render('member/modify_form', {loginedMember: result});
        
    }, 

    modifyConfirm: async (req, res) => {
        console.log(CLASS_NAME.concat('modifyConfirm()'));

        let result = await memberService.modifyConfirm(req);

        console.log('Service Result: ', result);

        if (result === statusConfig.MODIFY_FAIL) {
            res.render('member/modify_fail');

        } else if (result === statusConfig.MODIFY_SUCCESS) {
            res.render('member/modify_success', {loginedMember: result});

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

    kakaoDelete: (req, res) => {
        console.log(CLASS_NAME.concat('req.headers: ', JSON.stringify(req.headers, null, 2)));
        console.log(CLASS_NAME.concat('Session Data: ', JSON.stringify(req.session.user, null, 2)));

        // const authHeader = req.headers.authorization;
        // if (!authHeader) {
        //     return res.status(400).json({message: 'Authorization header is missing'});
        // }
        
        const accessToken = req.session.user.accessToken;
        const kakaoId = req.session.user.kakaoId;
        // const accessToken = req.headers.authorization.split(' ')[1];
        console.log(CLASS_NAME.concat('accessToken: ', accessToken));

        memberService.kakaoDelete(accessToken, kakaoId)
        .then(() => {
            res.status(200).json({message: '회원 탈퇴 완료'});
        })
        .catch((error) => {
            res.status(500).json({message: '탈퇴 중 오류 발생', error: error.message});
        });
    }

    // kakaoDelete: async (req, res) => {
    //     console.log(CLASS_NAME.concat('kakaoDelete()'));

    //     const accessToken = req.user.accessToken; // 사용자의 액세스 토큰을 가져옵니다.

    //     fetch('https://kapi.kakao.com/v1/user/unlink', {
    //         method: 'POST',
    //         headers: {
    //             'Authorization': `Bearer ${accessToken}`
    //         }
    //     })
    //     .then(response => {
    //         if (response.ok) {
    //             return response.json(); // 응답을 JSON으로 변환
    //         } else {
    //             // 탈퇴 요청 실패 처리
    //             console.error('회원 탈퇴 실패:', response.statusText);
    //             return res.status(response.status).send('회원 탈퇴에 실패했습니다.');
    //         }
    //     })
    //     .then(data => {
    //         // 성공적으로 탈퇴 처리
    //         console.log('회원 탈퇴 성공:', data);
    //         res.send('회원 탈퇴가 완료되었습니다.');
    //     })
    //     .catch(error => {
    //         console.error('오류 발생:', error);
    //         res.status(500).send('서버 오류가 발생했습니다.');
    //     });
    // }

}

module.exports = memberController;