const { passport } = require("../config/passportConfigure");

const passportLocalLogin = (req, res, next) => {
    passport.authenticate(
        "local",

        (err, user, info) => {
            console.log("user :", user);

            if (err) {
                console.log(err);
                return next(err);
            }

            if (!user) {
                return res.render("member/login_fail");
            } else {
                req.login(user, (loginErr) => {
                    if (loginErr) {
                        return next(loginErr); // 오류 발생 시 다음 미들웨어로 전달
                    }
                    console.log("loginUser : ", user);
                    return res.render("member/login_success", { loginedMember: user });
                });
            }
        }
    )(req, res, next);
};

module.exports = passportLocalLogin;
