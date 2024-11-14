const CLASS_NAME = '[memberService]';
const memberDao = require('./memberDao');
const statusConfig = require('../../config/statusConfig');
const bcrypt = require('bcrypt');
const axios = require('axios');
const {v4: uuid4} = require('uuid');
const sendMail = require('../../config/sendMail');

const DB = require('../db/db');

const memberService = {

    idConfirm: (req, res) => {
        console.log(CLASS_NAME.concat('idConfirm'));
        let post = req.body;
        let state = [post.m_id];

         // 프로필 이미지 경로를 추가합니다.
        let profileImage = req.filePath || '/img/profile_default.png';  // 기본 이미지를 설정해 둘 수 있습니다.

        console.log('post: ', post);
        console.log('state: ', state);
        console.log('Profile Image Path: ', profileImage);

        state.push(profileImage);

        return memberDao.idConfirm(state)
            .then(res => {
                if (res) {
                    return statusConfig.EXIST_ID;

                } else {
                    let state = [post.m_id, 
                        bcrypt.hashSync(post.m_pw, 10), 
                        post.m_nickname, 
                        post.m_mail, 
                        post.m_phone, 
                        post.m_gender, 
                        post.m_age, 
                        profileImage];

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
        console.log('req.user.M_ID', req.user.M_ID);
        console.log('req.user.M_ID', req.user.googleId);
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

    modifyConfirm: (updateData) => {
        console.log(CLASS_NAME.concat('modifyConfirm'));

        let state = updateData;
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

    kakaoDelete: (accessToken, kakaoId) => {
        console.log(CLASS_NAME.concat('kakaoDelete'));
        console.log(CLASS_NAME.concat('accessToken: ', accessToken));
        console.log(CLASS_NAME.concat('kakaoId: ', kakaoId));

        const url = 'https://kapi.kakao.com/v1/user/unlink';

        return axios.post(url, {
            target_id_type: 'user_id',
            target_id: kakaoId,
        }, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },

        })
            .then(response => {
                // console.log('unlink:', response);
                return memberDao.kakaoDelete(kakaoId);
            })
            .then(result => {
                console.log('DB 삭제 성공: ', result);
                return statusConfig.KAKAO_DELETE_SUCCESS;
            })
            .catch(error => {
                console.error('Error unlinking Kakao account:', error);
                throw statusConfig.KAKAO_DELETE_FAIL;  
            });
    }, 

    pwcheckConfirm: (state) => {
        console.log(CLASS_NAME.concat('pwcheckConfirm'));

        // let state = req.body;

        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));

        return memberDao.pwcheckConfirm(state)
        .then(res => {
            console.log('res: ', res);
            return statusConfig.PASSWORD_CHECK_SUCCESS;
        })
        .catch(err => {
            console.log('err: ', err);
            return statusConfig.PASSWORD_CHECK_FAIL;
        });
    }, 

    pwchangeConfirm: (userId, newPw) => {
        console.log(CLASS_NAME.concat('pwchangeConfirm'));
        const saltRounds = 10;

        // const {m_new_pw, userId} = state.body;

        return bcrypt.hash(newPw, saltRounds)
            .then(hashedPassword => {
                return memberDao.pwchangeConfirm(userId, hashedPassword);

            })
            .then(result => {
                if (result) {
                    return statusConfig.PASSWORD_CHANGE_SUCCESS;

                } else {
                    return statusConfig.PASSWORD_CHANGE_FAIL;
                }
            })
            .catch(error => {
                console.log('err: ', error);
                console.log('newPw: ', newPw);
                console.log('userId: ', userId);
                return statusConfig.PASSWORD_CHANGE_FAIL;
            });

        // console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));

        // return memberDao.pwchangeConfirm({userId, m_new_pw})
        // .then(res => {
        //     console.log('res: ', res);
        //     return statusConfig.PASSWORD_CHANGE_SUCCESS;
        // })
        // .catch(err => {
        //     console.log('err: ', err);
        //     return statusConfig.PASSWORD_CHANGE_FAIL;
        // });
    }, 

    kakaoSignupConfirm: (req, profileImage) => {
        console.log(CLASS_NAME.concat('kakaoSignupConfirm'));

        let state = req.body;
        let kakaoId = req.user.kakaoId;

        console.log('Profile Image Path: ', profileImage);

        // state 객체에 profileImage를 추가 (객체 프로퍼티로 추가)
        state.profileImage = profileImage;

        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));
        console.log(CLASS_NAME.concat('kakaoId: ', JSON.stringify(kakaoId, null, 2)));

        return memberDao.kakaoSignupConfirm(state, kakaoId)
            .then(result => {
                console.log('result: ', result);
                return statusConfig.KAKAO_LOGIN_SUCCESS;
            })
            .catch(err => {
                console.log('err: ', err);
                return statusConfig.KAKAO_LOGIN_FAIL;
            });

    }, 

    googleSignupConfirm: (req, profileImage) => {
        console.log(CLASS_NAME.concat('googleSignupConfirm'));

        let state = req.body;
        let googleId = req.user.googleId;

        console.log('Profile Image Path: ', profileImage);

        // state 객체에 profileImage를 추가 (객체 프로퍼티로 추가)
        state.profileImage = profileImage;

        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));
        console.log(CLASS_NAME.concat('googleId: ', JSON.stringify(googleId, null, 2)));

        return memberDao.googleSignupConfirm(state, googleId)
            .then(result => {
                console.log('result: ', result);
                return statusConfig.GOOGLE_LOGIN_SUCCESS;
            })
            .catch(err => {
                console.log('err: ', err);
                return statusConfig.GOOGLE_LOGIN_FAIL;
            });
    }, 

    googleDelete: (accessToken, googleId) => {
        console.log(CLASS_NAME.concat('googleDelete'));
        console.log(CLASS_NAME.concat('accessToken: ', accessToken));
        console.log(CLASS_NAME.concat('googleId: ', googleId));

        return axios.post(
            `https://accounts.google.com/o/oauth2/revoke?token=${accessToken}`
          )
            .then(response => {
                // console.log('unlink:', response);
                return memberDao.googleDelete(googleId);
            })
            .then(result => {
                console.log('DB 삭제 성공: ', result);
                return statusConfig.GOOGLE_DELETE_SUCCESS;
            })
            .catch(error => {
                console.error('Error unlinking Kakao account:', error);
                throw statusConfig.GOOGLE_DELETE_FAIL;  
            });

    }, 

    checkNickname: (nickname) => {
        console.log(CLASS_NAME.concat('checkNickname'));

        return memberDao.checkNickname(nickname)
        .then(isAvailable => {
            // isAvailable이 false이면 사용 가능, true면 중복된 닉네임
            console.log('isAvailable: ', isAvailable);
            if (isAvailable === true) {
                return statusConfig.EXIST_NICKNAME; 

            } else if (isAvailable === false) {
                return statusConfig.NICKNAME_POSSIBILITY;
            }
        })
        .catch(err => {
            // DB 오류나 다른 에러 발생 시 처리
            console.log('err: ', err);
            throw new Error('닉네임 중복 확인 실패');
        });

    }, 

    idFindConfirm: (nickname, mail) => {
        console.log(CLASS_NAME.concat('idFindConfirm'));
        // let post = req.body;
        // let state = [post.m_nickname, post.m_mail];

        return memberDao.idFindConfirm(nickname, mail)
            .then(memberId => {
                console.log('memberId: ', memberId);
                return memberId; // 실제 아이디를 반환

            })   
            .catch(err => {
                console.log('err: ', err);

                return null;
            });

    }, 

    pwFindConfirm: (id, mail) => {
        console.log(CLASS_NAME.concat('pwFindConfirm'));

        // 1. 회원 확인
        return memberDao.findMemberConfirm(id, mail)
            .then(member => {
                if (!member) {
                    // 회원을 찾을 수 없는 경우
                    return (statusConfig.MAIL_SEND_FAIL);
                    // {message: '일치하는 회원 정보를 찾을 수 없습니다.', status: 404}
                }

                // 2. 임시 비밀번호 생성
                const tempPassword = uuid4().slice(0, 8);   // 8자리 임시 비밀번호 생성

                // 3. 임시 비밀번호를 암호화해서 DB에 저장
                return bcrypt.hash(tempPassword, 10)
                    .then(hashedPassword => {
                        // 4. DB에 임시 비밀번호 업데이트
                        const expireTime = new Date();
                        expireTime.setHours(expireTime.getHours() + 1); // 1시간 후 만료

                        return memberDao.pwFindConfirm(id, hashedPassword, expireTime)
                            .then(() => {
                                // 5. 이메일로 임시 비밀번호 발송
                                return sendMail(mail, tempPassword)
                                    .then(() => {
                                        // 성공적으로 처리된 후 메시지 반환
                                        return (statusConfig.MAIL_SEND_SUCCESS); 
                                        // {message: '임시 비밀번호가 이메일로 발송되었습니다.', status: 200};
                                    });
                            });
                    });
            })
            .catch(error => {
                // 오류 처리
                return ({message: error.message || '서버 오류가 발생했습니다.', status: error.status || 500});
            });
    },

    getMembershipInfo: async (req) => {
        console.log(CLASS_NAME.concat('getMembershipInfo()'));
        try {
            let data = {}
            let m_no = req.user.M_NO;
            data.grade = await memberDao.selectMemberGrade();

            data.totalAmount = await memberDao.selectMemberPaymentTotal(m_no);
            return data;

        } catch (err) {
            console.log(CLASS_NAME.concat(err));
            throw err;

        }
    },



}

module.exports = memberService;