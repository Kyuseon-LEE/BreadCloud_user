const CLASS_NAME = '[announcementDao]';
const DB = require('../db/db');
const announcementDao = {

    selectAllAnnouncement: (itemsPerPage, offset) => {
        console.log(CLASS_NAME.concat('selectAllAnnouncement()'));

        return new Promise((resolve, reject) => {
            let sql = `SELECT BD_NO, BD_TITLE, BD_PREFIX, BD_REG_DATE FROM TBL_BOARD ORDER BY BD_REG_DATE DESC LIMIT ${itemsPerPage} OFFSET ${offset}`;

            DB.query(
                sql,
                (err, result) => {
                    if (err)
                        return reject(err);

                    else
                        return resolve(result);
                }
            );
        });
    },

    selectAllAnnouncementCount: () => {
        console.log(CLASS_NAME.concat('selectAllAnnouncementCount()'));

        return new Promise((resolve, reject) => {
            let sql = `SELECT COUNT(*) AS count FROM TBL_BOARD`;

            DB.query(
                sql,
                (err, result) => {
                    if (err)
                        return reject(err);

                    else
                        return resolve(result[0].count);
                }
            );
        });
    },

    selectAnnouncement: (bd_no) => {
        console.log(CLASS_NAME.concat('selectAnnouncement()'));

        return new Promise((resolve, reject) => {
            let sql = `SELECT * FROM TBL_BOARD WHERE BD_NO = ?`;

            DB.query(
                sql,
                [bd_no],
                (err, result) => {
                    if (err)
                        return reject(err);

                    else
                        return resolve(result[0]);
                }
            );
        });
    },

    selectAnnouncementByBdTitle: (bd_title) => {
        console.log(CLASS_NAME.concat('selectAnnouncementByBdTitle()'));

        return new Promise((resolve, reject) => {
            let sql = `SELECT * FROM TBL_BOARD WHERE BD_TITLE LIKE ?`;

            DB.query(
                sql,
                [bd_title],
                (err, result) => {
                    if (err)
                        return reject(err);

                    else
                        return resolve(result);
                }
            );
        });
    }
}

module.exports = announcementDao;