const CLASS_NAME = '[memberService]';
const memberDao = require('./memberDao');
const statusConfig = require('../../config/statusConfig');
const bcrypt = require('bcrypt');

const memberService = {

    idConfirm: (req, res) => {
        console.log(CLASS_NAME.concat('idConfirm'));
        let post = req.body;
        let state = [post.m_id];

            return memberDao.idConfirm(state)
            .then(res => {
                if (res) {
                    return statusConfig.EXIST_ID;

                } else {
                    let state = [post.m_id, bcrypt.hashSync(post.m_pw, 10), post.m_mail, post.m_phone];

                    return memberDao.insertNewMember(state)
                    .then(res => {
                        console.log(CLASS_NAME.concat('res: ', res));
                        if (res) {
                            return statusConfig.JOIN_SUCCESS;
                        } else {
                            return statusConfig.JOIN_FAIL;
                        }
                    })
                    .catch(err => {
                        console.log(err);
                        return statusConfig.DB_ERROR;

                    });
                }
            })
            .catch(err => {
                console.log(err);

                return statusConfig.DB_ERROR;
            })
    },

}

module.exports = memberService;