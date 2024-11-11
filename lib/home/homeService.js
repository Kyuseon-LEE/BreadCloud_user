// DB 연결 모듈 추가
const DB = require("../db/db");

const homeService = {
    // 홈 페이지
    home: (req, res) => {
        const breadSql = "SELECT * FROM TBL_BREAD";
        const reviewCountSql = `
            SELECT B_NO, COUNT(*) AS review_count
            FROM TBL_REVIEW
            GROUP BY B_NO
        `;
        
        DB.query(breadSql, (err, breads) => {
            if (err) throw err;

            DB.query(reviewCountSql, (err, reviewCounts) => {
                if (err) throw err;

                breads.forEach(bread => {
                    const review = reviewCounts.find(r => r.B_NO === bread.B_NO);
                    bread.review_count = review ? review.review_count : 0;
                });

                res.render("home/home", {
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
        const breadGradePriceSql = `SELECT * FROM TBL_BREAD_GRADE_PRICE WHERE B_NO = ?`;
        const params = [b_no];

        DB.query(breadSql, params, (err, breadResults) => {
            if (err) throw err;

            DB.query(reviewSql, params, (err, reviewResults) => {
                if (err) throw err;

                DB.query(qnaSql, params, (err, qnaResults) => {
                    if (err) throw err;

                    if (breadResults[0].B_GRADE_PRICE_STATUS == 1) {
                        DB.query(breadGradePriceSql, params, (err, gradePrice) => {
                            if (err) throw err;
                            console.log('greadePrice ==>', gradePrice);
                            const reviewCount = reviewResults.length;
                            const qnaCount = qnaResults.length;
                            console.log(req.user);
                            res.render("product/product", {
                                loginedMember: req.user,   // 로그인된 유저 정보 전달
                                selectedBread: breadResults[0],
                                reviews: reviewResults,
                                reviewCount,
                                gradePrice: gradePrice,
                                qnaList: qnaResults,
                                qnaCount

                            });
                        });
                    } else {
                        const reviewCount = reviewResults.length;
                        const qnaCount = qnaResults.length;
                        console.log(req.user);
                        res.render("product/product", {
                            loginedMember: req.user,   // 로그인된 유저 정보 전달
                            selectedBread: breadResults[0],
                            reviews: reviewResults,
                            reviewCount,
                            gradePrice: [],
                            qnaList: qnaResults,
                            qnaCount

                        });
                    }


                });
            });
        });
    },


    addReview: (req, res) => {
        console.log("req.user:", req.user); // req.user 전체 출력
        console.log("M_NO 확인:", req.user ? req.user.M_NO : "req.user가 없습니다."); // M_NO 확인
    
        if (!req.user || !req.user.M_NO) {
            return res.status(403).send("로그인이 필요합니다.");
        }
    
        const { comment, rating } = req.body;
        const b_no = req.query.b_no;
        const m_no = req.user.M_NO; // M_NO
    
        const insertReviewSql = `
            INSERT INTO TBL_REVIEW (B_NO, M_NO, R_COMMENT, R_RATING, R_REG_DATE) 
            VALUES (?, ?, ?, ?, NOW())
        `;
        const params = [b_no, m_no, comment, rating];
    
        console.log("쿼리 파라미터:", params); // 파라미터 확인
    
        DB.query(insertReviewSql, params, (err) => {
            if (err) {
                console.error("리뷰 저장 중 오류 발생:", err);
                return res.status(500).send("리뷰 저장에 실패했습니다.");
            }
            res.redirect(`/product/?no=${b_no}`);
        });
    },
    
    
    
    

    // Q&A 작성
    addQnA: (req, res) => {
        const { qnaContent, isSecret } = req.body;
        const b_no = req.query.b_no;
        const m_no = req.user ? req.user.M_NO : null;
    
        if (!b_no) {
            return res.status(400).send("제품 번호가 유효하지 않습니다.");
        }
    
        const qnaSql = `
            INSERT INTO TBL_QNA (Q_CONTENT, M_NO, B_NO, Q_SECRET, Q_DATE)
            VALUES (?, ?, ?, ?, NOW())
        `;
        const params = [qnaContent, m_no, b_no, isSecret ? 1 : 0];
    
        DB.query(qnaSql, params, (err) => {
            if (err) {
                console.error("Q&A 저장 중 오류 발생:", err);
                return res.status(500).send("Q&A 저장에 실패했습니다.");
            }
                
            res.send(`
                <script>
                    alert("Q&A가 작성되었습니다.");
                    window.opener.location.reload();  // 부모 창 새로고침
                    window.close();  // 팝업 닫기
                </script>
            `);
        });
    },

    // Q&A 목록 조회
    getQnA: (req, res) => {
        const b_no = req.query.no;
        const qnaSql = `
            SELECT Q.*, M.M_ID AS WRITER
            FROM TBL_QNA Q
            LEFT JOIN TBL_MEMBER M ON Q.M_NO = M.M_NO
            WHERE Q.B_NO = ?
            ORDER BY Q.Q_DATE DESC
        `;
        const params = [b_no];

        DB.query(qnaSql, params, (err, qnaResults) => {
            if (err) {
                console.error("Q&A 조회 중 오류 발생:", err);
                return res.status(500).send("Q&A 조회에 실패했습니다.");
            }
            res.json(qnaResults);
        });
    },

    reviewForm: (req, res) =>
        homeService.getReviews(req, res),

    // 리뷰 목록 조회
    getReviews : (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const offset = (page - 1) * limit;
        const searchQuery = req.query.search || '';
        const searchType = req.query.searchType || 'B_NAME';
    
        const searchColumn = searchType === 'M_ID' ? 'M.M_ID' : 'B.B_NAME';
    
        const reviewSql = `
            SELECT R.R_NO, B.B_IMG_NAME1, B.B_NAME, R.R_COMMENT, R.R_RATING, R.R_REG_DATE, M.M_ID 
            FROM TBL_REVIEW R
            JOIN TBL_BREAD B ON R.B_NO = B.B_NO 
            LEFT JOIN TBL_MEMBER M ON R.M_NO = M.M_NO
            WHERE ${searchColumn} LIKE ?
            ORDER BY R.R_NO DESC
            LIMIT ? OFFSET ?
        `;
        
        const countSql = `
            SELECT COUNT(*) AS totalCount 
            FROM TBL_REVIEW R
            JOIN TBL_BREAD B ON R.B_NO = B.B_NO 
            LEFT JOIN TBL_MEMBER M ON R.M_NO = M.M_NO
            WHERE ${searchColumn} LIKE ?
        `;
    
        const searchPattern = `%${searchQuery}%`;
    
        DB.query(countSql, [searchPattern], (err, countResults) => {
            if (err) {
                console.error("리뷰 총 개수 조회 중 오류 발생:", err);
                return res.status(500).send("리뷰 개수 조회에 실패했습니다.");
            }
    
            const totalCount = countResults[0].totalCount;
            const totalPages = Math.ceil(totalCount / limit);
    
            DB.query(reviewSql, [searchPattern, limit, offset], (err, reviewResults) => {
                if (err) {
                    console.error("리뷰 조회 중 오류 발생:", err);
                    return res.status(500).send("리뷰 조회에 실패했습니다.");
                }
    
                res.render("product/review", {
                    loginedMember: req.user,
                    reviews: reviewResults,
                    currentPage: page,
                    totalPages: totalPages,
                    searchQuery: searchQuery,
                    searchType: searchType
                });
            });
        });
    },

    qnaForm: (req, res) =>
        homeService.getQna(req, res),

    // 리뷰 목록 조회
    getQna: (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const offset = (page - 1) * limit;
        const searchQuery = req.query.search || '';
        const searchType = req.query.searchType || 'B_NAME';
    
        const searchColumn = searchType === 'M_ID' ? 'M.M_ID' : 'B.B_NAME';
    
        // Q&A 데이터를 가져오는 SQL 쿼리
        const qnaSql = `
            SELECT Q.Q_NO, B.B_IMG_NAME1, B.B_NAME, Q.Q_CONTENT, Q.Q_DATE, M.M_ID 
            FROM TBL_QNA Q
            JOIN TBL_BREAD B ON Q.B_NO = B.B_NO 
            LEFT JOIN TBL_MEMBER M ON Q.M_NO = M.M_NO
            WHERE ${searchColumn} LIKE ?
            ORDER BY Q.Q_NO DESC
            LIMIT ? OFFSET ?
        `;

        const countSql = `
            SELECT COUNT(*) AS totalCount 
            FROM TBL_QNA Q
            JOIN TBL_BREAD B ON Q.B_NO = B.B_NO 
            LEFT JOIN TBL_MEMBER M ON Q.M_NO = M.M_NO
            WHERE ${searchColumn} LIKE ?
        `;

    
        const searchPattern = `%${searchQuery}%`;
    
        DB.query(countSql, [searchPattern], (err, countResults) => {
            if (err) {
                console.error("Q&A 총 개수 조회 중 오류 발생:", err);
                return res.status(500).send("Q&A 개수 조회에 실패했습니다.");
            }
    
            const totalCount = countResults[0].totalCount;
            const totalPages = Math.ceil(totalCount / limit);
    
            DB.query(qnaSql, [searchPattern, limit, offset], (err, qnaResults) => {
                if (err) {
                    console.error("Q&A 조회 중 오류 발생:", err);
                    return res.status(500).send("Q&A 조회에 실패했습니다.");
                }
    
                res.render("product/q&a", {
                    loginedMember: req.user,
                    reviews: qnaResults,
                    currentPage: page,
                    totalPages: totalPages,
                    searchQuery: searchQuery,
                    searchType: searchType
                });
            });
        });
    },
    
    
};

module.exports = homeService;
