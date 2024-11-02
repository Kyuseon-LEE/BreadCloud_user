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
                        console.log(CLASS_NAME.concat('res: ', res));
                        resolve(res[0].count > 0);
                    }
                }
            )
        });
    }, 

    // 여기서부터 다시하기
    insertNewMember: (state) => {
        console.log(CLASS_NAME.concat('insertNewMember'));
        return new Promise((resolve, rejects) => {
            let sql = `INSERT INTO TBL_MEMBER(M_ID, M_PW, M_MAIL, M_PHONE) VALUES(?, ?, ?, ?)`;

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

    modifyForm: (state) => {
        console.log(CLASS_NAME.concat('modifyForm'));
        console.log('state: ', state);

        let post = [state.M_ID];
        console.log('post: ', post);

        return new Promise((resolve, reject) => {
            let sql = `SELECT M_NO, M_ID, M_MAIL, M_PHONE FROM TBL_MEMBER WHERE M_ID = ?`;
            
            DB.query(
                sql, 
                post, 
                (err, member) => {
                    if (err) {
                        console.log(CLASS_NAME.concat('err: ', err));
                        reject(err);
                    } else {
                        // console.log(CLASS_NAME.concat('member: ', member[0]));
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

        // console.log(CLASS_NAME.concat('post.m_no: ', post.M_NO));

        return new Promise((resolve, reject) => {
            let sql = 
            `
            UPDATE 
            TBL_MEMBER 
            SET 
            M_MAIL = ?, 
            M_PHONE = ?, 
            M_MOD_DATE = NOW() 
            `;

            if (post.m_pw) {
                sql += ', M_PW = ?';
            }

            sql += ' WHERE M_NO = ?';
    
            let states = [];

            states.push(post.m_mail, post.m_phone);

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
                        // console.log(CLASS_NAME.concat('Update Result: ', result));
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
    }

}

module.exports = memberDao;