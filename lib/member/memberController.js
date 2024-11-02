const CLASS_NAME = '[memberController]';
const memberService = require('./memberService');
const statusConfig = require('../../config/statusConfig');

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
    }

}

module.exports = memberController;