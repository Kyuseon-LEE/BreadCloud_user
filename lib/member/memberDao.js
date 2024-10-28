const CLASS_NAME = '[memberDao]';
const {rejects} = require('assert');
const DB = require('../db/db');
const statusConfig = require('../../config/statusConfig');
const fs = require('fs');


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
    }

}

module.exports = memberDao;