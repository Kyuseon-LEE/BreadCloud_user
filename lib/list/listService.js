const DB = require('../db/db');
const createPageMaker = require('../../lib/pagination/pageMaker');

const listService = {
    // 기존의 렌더링 메서드는 그대로 유지합니다.
    bread: (req, res, user) => {
        res.render('category/bread', { 
            loginedMember: user
        });
    },
    cake: (req, res, user) => {
        res.render('category/cake', { 
            loginedMember: user 
        });
    },
    sandwich: (req, res, user) => {
        res.render('category/sandwich', { 
            loginedMember: user 
        });
    },

    // 공통 리스트 조회 함수
    getList: (req, res, category, pageNum, amount) => {
        const offset = (pageNum - 1) * amount;
        const sortOption = req.query.sort || 'name'; // 정렬 옵션 기본값: 'name'

        // 정렬 기준 설정
        let orderBy;
        switch (sortOption) {
            case 'price':
                orderBy = 'b.B_PRICE ASC';
                break;
            case 'rank':
                orderBy = 'B_RANK DESC';
                break;
            case 'review':
                orderBy = 'review_count DESC';
                break;
            case 'new':
                orderBy = 'b.B_REG_DATE DESC';
                break;
            default:
                orderBy = 'b.B_NAME ASC';
                break;
        }

        const sql = `
            SELECT b.*, 
                ROUND(COALESCE(AVG(r.R_RATING), 0), 2) AS B_RANK, 
                COALESCE(COUNT(r.R_NO), 0) AS review_count
            FROM TBL_BREAD b
            LEFT JOIN TBL_REVIEW r ON b.B_NO = r.B_NO
            WHERE b.B_CATEGORY = ? AND b.BS_NO != 3  -- BS_NO가 3이 아닌 경우만 가져오기
            GROUP BY b.B_NO
            ORDER BY ${orderBy}
            LIMIT ${amount} OFFSET ${offset}
        `;

        DB.query(sql, [category], (err, result) => {
            if (err) {
                console.log(`[listService] get Data from DB error for category ${category}`);
                return res.status(500).send('[listService] Database query error');
            }

            // BS_NO가 3이 아닌 경우의 총 레코드 수를 구하는 쿼리
            const countSql = `SELECT COUNT(*) AS total FROM TBL_BREAD WHERE B_CATEGORY = ? AND BS_NO != 3`;
            DB.query(countSql, [category], (err, countResult) => {
                if (err) {
                    console.log(`[listService] Database query error for count in category ${category}`);
                    return res.status(500).send('[listService] Database query error from select count');
                }

                const totalList = countResult[0].total;
                const pageMaker = createPageMaker(totalList, pageNum, amount);

                console.log('list--->', result);
                console.log('pageMaker---->', totalList);
                
                res.json({ list: result, pageMaker, loginedMember: req.user });
            });
        });
    },

    // 각각의 카테고리별 메서드 정의
    getBreadList: (req, res, pageNum, amount) => {
        listService.getList(req, res, 1, pageNum, amount);  // 빵 카테고리: 1
    },

    getCakeList: (req, res, pageNum, amount) => {
        listService.getList(req, res, 2, pageNum, amount);  // 케이크 카테고리: 2
    },

    getSandwichList: (req, res, pageNum, amount) => {
        listService.getList(req, res, 3, pageNum, amount);  // 샌드위치 카테고리: 3
    }
};

module.exports = listService;
