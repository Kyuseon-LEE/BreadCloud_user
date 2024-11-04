const CLASS_NAME = '[memberService]';
const memberDao = require('./memberDao');
const statusConfig = require('../../config/statusConfig');
const bcrypt = require('bcrypt');
const fetch = require('axios');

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

    modifyForm: (req) => {
        console.log(CLASS_NAME.concat('modifyForm'));
        console.log('req.user.M_ID', req.user.kakaoId);
        let user = req.user;
        let state = [];
        let sql = `SELECT * FROM TBL_MEMBER `;

        if (user.googleId !== undefined) {
            state.push(user.googleId);
            sql += `WHERE M_GOOGLE_ID = ?`;
        } else if (user.kakaoId !== undefined) {
            state.push(user.kakaoId);
            sql += `WHERE M_KAKAO_ID = ?`;
        } else {
            state.push(user.M_ID);
            sql += `WHERE M_ID = ?`;
        }
        
        console.log('sql: ', sql);

        return memberDao.modifyForm(sql, state)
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
    }, 

    kakaoDelete: (accessToken) => {
        const url = 'https://kapi.kakao.com/v1/user/unlink';

        return axios.delete(url, {
            headers: {
                Authorizaion: `Bearer ${accessToken}`, 
            }, 
        })
        .then((response) => {
            if (response.status !== 204) {
                throw new Error('회원 탈퇴 실패');
            }
        });
    }

    // kakaoDelete: (req, res) => {
    //     console.log(CLASS_NAME.concat('kakaoDelete'));

    //     let accessToken = req.user.accessToken;

    //     fetch('https://kapi.kakao.com/v1/user/unlink', {
    //         method: 'POST', 
    //         headers: {
    //             'Authorization': `Bearer ${accessToken}`
    //         }
    //     })
    //     .then(response => {
    //         if (response.ok) {
    //             return response.json();
    //         } else {
    //             console.error('회원 탈퇴 실패: ', response.statusText);
    //             return res.status(response.status).send('회원 탈퇴에 실패했습니다');
    //         }
    //     })
    //     .then(data => {
    //         console.log('회원 탈퇴 성공: ', data);
    //         res.send('회원 탈퇴가 완료되었습니다');
    //     })
    //     .catch(error => {
    //         console.error('오류 발생: ', error);
    //         res.status(500).send('서버 오류가 발생했습니다');
    //     });
    // }

}

module.exports = memberService;