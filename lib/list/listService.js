const DB = require('../db/db');
const createPageMaker = require('../../lib/pagination/pageMaker');

const listService = {
    bread: (req, res) => {
        res.render('category/bread');
    },
    
    getBreadList: (req, res, pageNum, amount) => {
        
        const offset = (pageNum - 1) * amount;
        
        // 리뷰 수와 평균 별점을 함께 가져오는 쿼리
        const sql = `
            SELECT b.*, 
                ROUND(COALESCE(AVG(r.R_RATING), 0), 2) AS B_RANK, 
                COALESCE(COUNT(r.R_NO), 0) AS review_count
            FROM TBL_BREAD b
            LEFT JOIN TBL_REVIEW r ON b.B_NO = r.B_NO
            GROUP BY b.B_NO
            LIMIT ${amount} OFFSET ${offset}
        `;

        DB.query(sql, (err, result) => {
            if (err) {
                console.log('[listService] get Data from DB error!');
                return res.status(500).send('[listService] Database query error');
            }

            const countSql = `SELECT COUNT(*) AS total FROM TBL_BREAD`;
            DB.query(countSql, (err, countResult) => {
                if (err) {
                    console.log("[listService] database query error from select count");
                    return res.status(500).send("[listService] database query error from select count");
                }

                const totalList = countResult[0].total;
                const pageMaker = createPageMaker(totalList, pageNum, amount);

                console.log('list--->', result);
                console.log('pageMaker---->', pageMaker);
                
                res.json({ list: result, pageMaker });
            });
        });
    },

    cake: (req, res) => {
        res.render('category/cake');
    },

    sandwich: (req, res) => {
        res.render('category/sandwich');
    },
};

module.exports = listService;
