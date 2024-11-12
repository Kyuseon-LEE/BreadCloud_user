const express = require("express");
const router = express.Router();
const DB = require('../lib/db/db');

router.get('/', (req, res) => {
    const query = req.query.query;

    // 제품 정보와 리뷰 개수 및 평균 평점을 가져오는 쿼리 (BS_NO 추가)
    const searchQuery = `
        SELECT b.B_NO, b.B_NAME, b.B_PRICE, b.B_IMG_NAME1, b.B_RANK, b.BS_NO,
               COUNT(r.R_NO) AS review_count,
               IFNULL(ROUND(AVG(r.R_RATING), 1), 0) AS avg_rating
        FROM TBL_BREAD b
        LEFT JOIN TBL_REVIEW r ON b.B_NO = r.B_NO
        WHERE b.B_NAME LIKE ?
        GROUP BY b.B_NO
    `;
    
    DB.query(searchQuery, [`%${query}%`], (error, results) => {
        if (error) {
            console.error("검색 오류:", error);
            return res.status(500).send("서버 오류가 발생했습니다.");
        }

        // 검색 결과 페이지에 렌더링
        res.render('search/search_result', { products: results, query });
    });
});

module.exports = router;
