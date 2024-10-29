const DB = require('../db/db');

const homeService = {
    // 홈 페이지
    home: (req, res) => {
        const breadSql = 'SELECT * FROM TBL_BREAD';
        const reviewCountSql = `
            SELECT B_NO, COUNT(*) AS review_count
            FROM TBL_REVIEW
            GROUP BY B_NO
        `;
        
        // TBL_BREAD 조회
        DB.query(breadSql, (err, breads) => {
            if (err) throw err;

            // 각 B_NO별 리뷰 개수 조회
            DB.query(reviewCountSql, (err, reviewCounts) => {
                if (err) throw err;

                // 각 빵 데이터에 리뷰 개수 추가
                breads.forEach(bread => {
                    const review = reviewCounts.find(r => r.B_NO === bread.B_NO);
                    bread.review_count = review ? review.review_count : 0; // 리뷰가 없으면 0
                });

                res.render('home/home', {
                    loginedMember: req.user,
                    breads: breads
                });
            });
        });
    },
    
    // 제품 상세 페이지
    product: (req, res) => {
        const b_no = req.query.no;
        const breadSql = `
            SELECT B.*, BC.BC_NAME 
            FROM TBL_BREAD B
            JOIN TBL_BREAD_CATEGORY BC ON B.B_CATEGORY = BC.BC_NO
            WHERE B.B_NO = ?
        `;
        const reviewSql = `
            SELECT R.*, M.M_ID
            FROM TBL_REVIEW R
            LEFT JOIN TBL_MEMBER M ON R.M_NO = M.M_NO
            WHERE R.B_NO = ?
            ORDER BY R.R_REG_DATE DESC
        `;
        const qnaSql = `
            SELECT Q.Q_STATUS, Q.Q_CONTENT, Q.A_CONTENT, Q.A_DATE, M.M_ID AS WRITER, Q.Q_DATE
            FROM TBL_QNA Q
            LEFT JOIN TBL_MEMBER M ON Q.M_NO = M.M_NO
            WHERE Q.B_NO = ?
            ORDER BY Q.Q_DATE DESC
        `;
        const params = [b_no];
    
        DB.query(breadSql, params, (err, breadResults) => {
            if (err) throw err;
    
            DB.query(reviewSql, params, (err, reviewResults) => {
                if (err) throw err;
    
                DB.query(qnaSql, params, (err, qnaResults) => {
                    if (err) throw err;
    
                    const reviewCount = reviewResults.length;
                    const qnaCount = qnaResults.length;
    
                    res.render('product/product', {
                        loginedMember: req.user,
                        selectedBread: breadResults[0],
                        reviews: reviewResults,
                        reviewCount,
                        qnaList: qnaResults,
                        qnaCount
                    });
                });
            });
        });
    },
    
        

    // 리뷰 작성
    addReview: (req, res) => {
        const { comment, rating } = req.body;
        const b_no = req.query.b_no;
        const m_no = req.user ? req.user.M_NO : null; 

        const insertReviewSql = `
            INSERT INTO TBL_REVIEW (B_NO, M_NO, R_COMMENT, R_RATING, R_REG_DATE) 
            VALUES (?, ?, ?, ?, NOW())
        `;
        const params = [b_no, m_no, comment, rating];

        DB.query(insertReviewSql, params, (err) => {
            if (err) {
                console.error("리뷰 저장 중 오류 발생:", err);
                return res.status(500).send("리뷰 저장에 실패했습니다.");
            }
            res.redirect(`/product/?no=${b_no}`);
        });
    },

    
};

module.exports = homeService;
