const DB = require('../db/db');
const createPageMaker = require('../../lib/pagination/pageMaker');
const Criteria = require('../../lib/pagination/criteria');
const { query } = require('express');

const notionDao = {
    // 공통 리스트 조회 함수
    getList: (req, res, pageNum, amount, category) => {
        console.log("[notionDao] getList");

        // 페이지 정보 설정
        Criteria.setPageNum(pageNum);
        Criteria.setAmount(amount);

        const skip = Criteria.getSkip();
        const limit = Criteria.getAmount();

        let sql = `SELECT * FROM TBL_FAQ WHERE 1=1`;
        let params = [skip, limit];
        console.log("category",category);

        // 카테고리 조건 추가
        if (category && category !== 'all') {
            sql += ` AND FAQ_CATEGORY = ?`;
            params.unshift(category);
        }

        // FAQ 리스트 조회
        DB.query(sql + ` ORDER BY FAQ_NO DESC LIMIT ?, ?`, params, (err, list) => {
            if (err) {
                console.log("[notionDao] Error querying FAQ list:", err);
                return res.status(500).send('데이터베이스 오류가 발생했습니다.');
            }

            // 전체 갯수를 구하는 쿼리 (카테고리 필터링된 결과의 총 갯수)
            let countSql = `SELECT COUNT(*) AS total FROM TBL_FAQ WHERE 1=1`; 
            if (category && category !== 'all') {
                countSql += ` AND FAQ_CATEGORY = ?`;
            }

            DB.query(countSql, [category], (err, result) => {
                if (err) {
                    console.log("[notionDao] Error querying total count:", err);
                    return res.status(500).send('전체 데이터 수를 가져오는 데 오류가 발생했습니다.');
                }

                // 페이지메이커 생성
                const total = result[0].total;
                const pageInfo = createPageMaker(total, pageNum, amount);

                console.log("FAQ List", list);
                console.log("Page Info:", pageInfo);

                // 클라이언트로 리스트와 페이지 정보를 반환
                res.json({list: list, pageInfo: pageInfo, loginedMember : req.user});
            });
        });
    },

    
};

module.exports = notionDao;
