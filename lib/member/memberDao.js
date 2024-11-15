const CLASS_NAME = '[memberDao]';
const {rejects} = require('assert');
const DB = require('../db/db');
const statusConfig = require('../../config/statusConfig');
const fs = require('fs');
const bcrypt = require('bcrypt');


const memberDao = {

    idConfirm: (state) => {
        console.log(CLASS_NAME.concat('idConfirm'));
        return new Promise((resolve, rejects) => {
            let sql = `SELECT COUNT (*) AS count FROM TBL_MEMBER WHERE M_ID = ?`;

            DB.query(
                sql, 
                state, 
                (err, res) => {
                    if (err) {
                        rejects(err);
                    } else {
                        console.log(CLASS_NAME.concat('res: ', JSON.stringify(res, null, 2)));
                        console.log(CLASS_NAME.concat('res: ', res));
                        resolve(res[0].count > 0);
                    }
                }
            )
        });
    }, 

    insertNewMember: (state) => {
        console.log(CLASS_NAME.concat('insertNewMember'));
        return new Promise((resolve, rejects) => {
            // let profileImage = state.profileImage || '/img/profile_default.png';
            let sql = 
            `
            INSERT 
            INTO 
            TBL_MEMBER(
            M_ID, 
            M_PW, 
            M_NICKNAME, 
            M_MAIL, 
            M_PHONE, 
            M_GENDER, 
            M_AGE, 
            M_PROFILE_IMG) 
            VALUES(?, ?, ?, ?, ?, ?, ?, ?)
            `;

            DB.query(
                sql, 
                state, 
                (err, res) => {
                    if(err) {
                        console.log(CLASS_NAME.concat('err: ', err));
                        rejects(err);
                    } else {
                        console.log(CLASS_NAME.concat('res.affectedRows: ', res.affectedRows));
                        resolve(res.affectedRows > 0);
                    }
                }
            )
        });
    }, 

    modifyForm: (sql, state) => {
        console.log(CLASS_NAME.concat('modifyForm'));

        return new Promise((resolve, reject) => {
            
            DB.query(
                sql, 
                state, 
                (err, member) => {
                    if (err) {
                        console.log(CLASS_NAME.concat('err: ', err));
                        reject(err);
                    } else {
                        console.log(CLASS_NAME.concat('member: ', JSON.stringify(member[0], null, 2)));
                        if (member.length > 0) {
                            resolve(member[0]);
                        } else {
                            console.log(CLASS_NAME.concat('No results found'));
                            resolve(null);
                        }
                    }
                }
            )
        });
    }, 
    
    modifyConfirm: (state) => {
        console.log(CLASS_NAME.concat('modifyConfirm'));
        console.log('state: ', state);

        let post = state;
        console.log(CLASS_NAME.concat('post: ', JSON.stringify(post, null, 2)));

        return new Promise((resolve, reject) => {
            let sql = 
            `
            UPDATE 
            TBL_MEMBER 
            SET 
            M_NICKNAME = ?, 
            M_MAIL = ?, 
            M_PHONE = ?, 
            M_GENDER = ?, 
            M_AGE = ?, 
            M_PROFILE_IMG = ?, 
            M_MOD_DATE = NOW() 
            `;

            if (post.m_pw) {
                sql += ', M_PW = ?';
            }

            sql += ' WHERE M_NO = ?';
    
            let states = [];

            states.push(post.m_nickname, post.m_mail, post.m_phone, post.m_gender, post.m_age, post.m_profile_img);

            if (post.m_pw) {
                states.push(bcrypt.hashSync(post.m_pw, 10));
            } 

            states.push(post.m_no);


            console.log(CLASS_NAME.concat('States before query: ', JSON.stringify(states, null, 2))); // 쿼리 전 상태 로그
    
            DB.query(
                sql, 
                states, 
                (err, result) => {
                    if (err) {
                        console.log(CLASS_NAME.concat('err: ', err));
                        reject(err);
                    } else {
                        console.log(CLASS_NAME.concat('Update Result: ', JSON.stringify(result, null, 2))); // 쿼리 결과 로그
                        resolve(statusConfig.MODIFY_SUCCESS);
                    }
                }
            )
        });

    }, 

    existingPassword: (state) => {
        console.log(CLASS_NAME.concat('existingPassword'));

        return new Promise((resolve, reject) => {
            let sql = `SELECT M_PW FROM TBL_MEMBER WHERE M_NO = ?`;
            DB.query(sql, [state.m_no], (err, res) => {
                if (err) {
                    return reject(err);
                }

                if (res.length > 0) {
                    resolve(res[0].M_PW);
                } else {
                    resolve(null);
                }
            });
        });
    }, 

    deleteConfirm: (state) => {
        console.log(CLASS_NAME.concat('deleteConfirm'));

        let post = state;

        return new Promise((resolve, reject) => {
            let sql = `DELETE FROM TBL_MEMBER WHERE M_ID = ?`;
            DB.query(
                sql, 
                [post.M_ID], 
                (err, result) => {
                    if (err) {
                        console.log('err: ', err);
                        reject(err);
                    } else {
                        console.log('result: ', result);
                        resolve(result);
                    }
            });
        });
    }, 

    kakaoDelete: (kakaoId) => {
        console.log(CLASS_NAME.concat('kakaoDelete'));

        const deleteSql = `DELETE FROM TBL_MEMBER WHERE M_KAKAO_ID = ?`;

        return new Promise((resolve, reject) => {
            DB.query(
                deleteSql, 
                [String(kakaoId)], 
                (err, result) => {
                    if (err) {
                        console.log('err: ', err);
                        reject(statusConfig.KAKAO_DELETE_FAIL);
                    } else {
                        console.log('result: ', result);
                        resolve(statusConfig.KAKAO_DELETE_SUCCESS);
                    }
            });
        });
    }, 
    
    pwcheckConfirm: (state) => {
        console.log(CLASS_NAME.concat('pwcheckConfirm'));
        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));

        return new Promise((resolve, reject) => {
            // 1. 현재 비밀번호 확인 SQL 쿼리
            const currentPwSql = `SELECT M_PW FROM TBL_MEMBER WHERE M_NO = ?`;

            // 현재 비밀번호를 DB에서 확인
            DB.query(
                currentPwSql, 
                [state.m_no], 
                (err, results) => {
                    if (err) {
                        reject('현재 비밀번호 확인 중 오류 발생');

                    } else if (results.length === 0) {
                        reject('사용자를 찾을 수 없습니다.');

                    } else {
                        // 2. DB에서 가져온 비밀번호와 비교
                        const currentPasswordFromDB = results[0].M_PW;

                        // DB에서 비밀번호가 정상적으로 가져왔는지 확인
                        console.log('currentPasswordFromDB: ', currentPasswordFromDB);
                        console.log('state.currentPassword: ', state.currentPassword);

                        // 현재 입력된 비밀번호와 DB의 비밀번호를 비교 (암호화된 비밀번호는 비교할 때 복호화 필요)
                        bcrypt.compare(state.currentPassword, currentPasswordFromDB, (err, isMatch) => {
                            if (err) {
                                console.log('err: ', err);
                                reject('비밀번호 비교 중 오류 발생');

                            } else if (!isMatch) {
                                reject('현재 비밀번호가 일치하지 않습니다');

                            } else {
                                // 3. 현재 비밀번호가 맞다면, 새로운 비밀번호 변경 가능 상태를 반환
                                resolve(statusConfig.PASSWORD_CHECK_SUCCESS);
                            }
                        });
                    }
                });
        });
    }, 

    pwchangeConfirm: (userId, newPw) => {
        console.log(CLASS_NAME.concat('pwchangeConfirm'));
        const sql = `UPDATE TBL_MEMBER SET M_PW = ? WHERE M_ID = ?`;
    
        return new Promise((resolve, reject) => {
            // 쿼리 실행
            DB.query(sql, [newPw, userId], (err, result) => {
                if (err) {
                    console.log('Error:', err);
                    reject(statusConfig.PASSWORD_CHANGE_FAIL);  // 에러 발생시 reject
                } else {
                    if (result.affectedRows > 0) {
                        resolve(statusConfig.PASSWORD_CHANGE_SUCCESS);  // 비밀번호 변경 성공
                    } else {
                        resolve(statusConfig.PASSWORD_CHANGE_FAIL);  // 비밀번호 변경 실패
                    }
                }
            });
        });
    }, 
    
    kakaoSignupConfirm: (state, kakaoId) => {
        console.log(CLASS_NAME.concat('kakaoSignupConfirm'));
        console.log('state: ', state);

        let post = state;

        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));

        let states = [];
        let sql = `UPDATE TBL_MEMBER SET M_MOD_DATE = NOW()`;

        if (post.m_nickname) {
            sql += `, M_NICKNAME = ?`;
            states.push(post.m_nickname);
        }

        if (post.m_gender) {
            sql += `, M_GENDER = ?`;
            states.push(post.m_gender);
        }

        if (post.m_age) {
            sql += `, M_AGE = ?`;
            states.push(post.m_age);
        }

        if (post.m_mail) {
            sql += `, M_MAIL = ?`;
            states.push(post.m_mail);
        }

        if (post.profileImage) {
            sql += `, M_PROFILE_IMG = ?`;
            states.push(post.profileImage);
        }

        if (post.m_phone) {
            sql += `, M_PHONE = ?`;
            states.push(post.m_phone);
        }

        sql += `WHERE M_KAKAO_ID = ?`;
        states.push(String(kakaoId));

        console.log('sql: ', sql);
        console.log('states: ', states);
        console.log('kakaoId: ', String(kakaoId));

        return new Promise((resolve, reject) => {
            DB.query(
                sql, 
                states, 
                (err, result) => {
                    if (err) {
                        console.log('err: ', err);
                        reject(statusConfig.KAKAO_LOGIN_FAIL);

                    } else {
                        console.log('result: ', result);
                        resolve(statusConfig.KAKAO_LOGIN_SUCCESS);

                    }
                }
            );

        });
    }, 

    googleSignupConfirm: (state, googleId) => {
        console.log(CLASS_NAME.concat('googleSignupConfirm'));
        console.log('state: ', state);

        let post = state;

        console.log(CLASS_NAME.concat('state: ', JSON.stringify(state, null, 2)));

        let states = [];
        let sql = `UPDATE TBL_MEMBER SET M_MOD_DATE = NOW()`;

        if (post.m_nickname) {
            sql += `, M_NICKNAME = ?`;
            states.push(post.m_nickname);
        }

        if (post.m_gender) {
            sql += `, M_GENDER = ?`;
            states.push(post.m_gender);
        }

        if (post.m_age) {
            sql += `, M_AGE = ?`;
            states.push(post.m_age);
        }

        if (post.profileImage) {
            sql += `, M_PROFILE_IMG = ?`;
            states.push(post.profileImage);
        }

        if (post.m_phone) {
            sql += `, M_PHONE = ?`;
            states.push(post.m_phone);
        }

        sql += `WHERE M_GOOGLE_ID = ?`;
        states.push(googleId);

        console.log('sql: ', sql);
        console.log('states: ', states);
        console.log('googleId: ', googleId);

        return new Promise((resolve, reject) => {
            DB.query(
                sql, 
                states, 
                (err, result) => {
                    if (err) {
                        console.log('err: ', err);
                        reject(statusConfig.GOOGLE_LOGIN_FAIL);

                    } else {
                        console.log('result: ', result);
                        resolve(statusConfig.GOOGLE_LOGIN_SUCCESS);

                    }
                }
            );

        });

    }, 

    googleDelete: (googleId) => {
        console.log(CLASS_NAME.concat('googleDelete'));

        const deleteSql = `DELETE FROM TBL_MEMBER WHERE M_GOOGLE_ID = ?`;

        return new Promise((resolve, reject) => {
            DB.query(
                deleteSql, 
                [googleId], 
                (err, result) => {
                    if (err) {
                        console.log('err: ', err);
                        reject(statusConfig.GOOGLE_DELETE_FAIL);
                    } else {
                        console.log('result: ', result);
                        resolve(statusConfig.GOOGLE_DELETE_SUCCESS);
                    }
            });
        });

    }, 

    checkNickname: (nickname) => {
        console.log(CLASS_NAME.concat('checkNickname'));

        return new Promise((resolve, reject) => {

            let sql = `SELECT COUNT(*) AS count FROM TBL_MEMBER WHERE M_NICKNAME = ?`;

            DB.query(
                sql, 
                [nickname], 
                (err, result) => {
                    if (err) {
                        console.log('Error checking nickname: ', err);
                        reject(err);

                    } else {
                        console.log('result: ', result);
                        resolve(result[0].count > 0);   // 중복된 닉네임 있으면 true, 없으면 false

                    }
                }
            );
        });
    },

    idFindConfirm: (nickname, mail) => {
        console.log(CLASS_NAME.concat('idFindConfirm'));

        return new Promise((resolve, rejects) => {

            let sql = `SELECT M_ID FROM TBL_MEMBER WHERE M_NICKNAME = ? AND M_MAIL = ?`;

            DB.query(
                sql, 
                [nickname, mail], 
                (err, res) => {
                    if (err) {
                        console.log(CLASS_NAME.concat('err: ', err));
                        rejects('아이디 찾기 실패');  // 명확한 오류 메시지 반환
                    } else {
                        console.log(CLASS_NAME.concat('res[0].M_ID: ', JSON.stringify(res[0].M_ID, null, 2)));  // 쿼리 결과 출력
    
                        // 결과가 비어있다면 바로 reject
                        if (!res || res.length === 0) {
                            rejects(null);
                        } else {
                            // 결과가 있을 경우에만 M_ID를 가져옴
                            const memberId = res[0].M_ID;
                            if (memberId) {
                                console.log(CLASS_NAME.concat('아이디: ', memberId));
                                resolve(memberId);
                            } else {
                                rejects(null);
                            }
                        }
                    }
                }
            )
        });
    }, 

    // 아이디와 이메일로 회원 조회
    findMemberConfirm: (id, mail) => {
        console.log(CLASS_NAME.concat('pwFindConfirm'));

        let sql = `SELECT M_ID FROM TBL_MEMBER WHERE M_ID = ? AND M_MAIL = ?`;

        return DB.promise().query(sql, [id, mail])
            .then(result => {
                return result[0].length > 0 ? result[0][0] : null;    // 결과 없으면 null 반환
            })
            .catch(error => {
                console.error('DB 조회 오류: ', error);
                return Promise.reject({message: 'DB 조회 중 오류가 발생했습니다.', status: 500});
            });
    }, 
    
    // 비밀번호 업데이트
    pwFindConfirm: (memberId, hashedPassword) => {
        console.log(CLASS_NAME.concat('pwFindConfirm'));

        const updateSql = `UPDATE TBL_MEMBER SET M_PW = ? WHERE M_ID = ?`;
    
        return DB.promise().query(updateSql, [hashedPassword, memberId])
            .catch(error => {
                console.error('비밀번호 업데이트 오류:', error);
                return Promise.reject({ message: 'DB 업데이트 중 오류가 발생했습니다.', status: 500 });
            });
    },

    selectMemberGrade: () => {
        console.log(CLASS_NAME.concat('selectMemberGrade()'));

        return new Promise((resolve, reject) => {

            let sql = `SELECT * FROM TBL_MEMBER_GRADE`;

            DB.query(
                sql,
                (err, result) => {
                    if (err) {
                        console.log('Error checking nickname: ', err);
                        reject(err);

                    } else {
                        console.log('result: ', result);
                        resolve(result);

                    }
                }
            );
        });
    },

    selectMemberPaymentTotal: (m_no) => {
        console.log(CLASS_NAME.concat('selectMemberPaymentTotal()'));
        return new Promise((resolve, reject) => {

            let sql = `SELECT * FROM TBL_MEMBER_PAYMENT_TOTAL WHERE M_NO = ?`;

            DB.query(
                sql,
                [m_no],
                (err, result) => {
                    if (err) {
                        console.log('Error checking nickname: ', err);
                        reject(err);

                    } else {
                        console.log('result: ', result);
                        resolve(result);

                    }
                }
            );
        });
    }
}

module.exports = memberDao;