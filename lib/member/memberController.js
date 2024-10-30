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
    }

}

module.exports = memberController;