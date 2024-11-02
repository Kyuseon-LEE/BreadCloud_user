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

    modifyForm: (req, res) => {
        console.log(CLASS_NAME.concat('modifyForm'));
        console.log('req.user', req.user);

        let state = req.user;

        console.log('state: ', state);

        return memberDao.modifyForm(state)
        .then(result => {
            // console.log(CLASS_NAME.concat('res: ', result));
            // JSON.stringify의 출력 포맷을 지정하여, 각 레벨을 2칸의 공백으로 들여쓰기한 코드
            console.log(CLASS_NAME.concat('res: ', JSON.stringify(result, null, 2)));
            return result;
        })
        .catch(err => {
            console.log(err);

            return null;
        });

    }, 

    modifyConfirm: (req, res) => {
        console.log(CLASS_NAME.concat('modifyConfirm'));

        let state = req.body;
        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));

        return memberDao.modifyConfirm(state)
        .then(result => {
            console.log(CLASS_NAME.concat('res: ', result));
            if (result) {
                return statusConfig.MODIFY_SUCCESS;

            } else if (!state.m_pw) {
                return memberDao.existingPassword(state)
                .then(result => {
                    console.log(CLASS_NAME.concat('res: ', result));
                    return statusConfig.MODIFY_SUCCESS;
                })
                .catch(err => {
                    console.log(err);

                    return null;
                });

            } else {
                return statusConfig.MODIFY_FAIL;
            }
        })
        .catch(err => {
            console.log(err);
            return null;
        });
    }, 

    deleteConfirm: (req, res) => {
        console.log(CLASS_NAME.concat('deleteConfirm'));

        let state = req.user;

        console.log('state: ', state);

        return memberDao.deleteConfirm(state)
        .then(result => {
            console.log('result: ', result);
            return statusConfig.DELETE_SUCCESS;
        })
        .catch(err => {
            console.log('err: ', err);
            return statusConfig.DELETE_FAIL;
        });
    }

}

module.exports = memberService;