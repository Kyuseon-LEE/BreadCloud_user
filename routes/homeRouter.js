const express = require("express");
const router = express.Router();
const homeService = require('../lib/home/homeService');

router.get("/", (req, res) => {
   homeService.home(req, res);
});

router.get("/product", (req, res) => {
   homeService.product(req, res);
});

router.post("/product/review", (req, res) => {
   homeService.addReview(req, res);
});

// Q&A 작성
router.get("/product/qna/new", (req, res) => {
   const b_no = req.query.b_no;
   res.render("product/qna_new", { b_no });
});

router.post("/product/qna", (req, res) => {
   homeService.addQnA(req, res);
});

// Q&A 조회
router.get("/product/qna", (req, res) => {
   homeService.getQnA(req, res);
});

// 리뷰 목록
router.get("/product/review", (req, res) => {
   homeService.reviewForm(req, res);
});

router.get("/product/review", (req, res) => {
   homeService.getReviews(req, res);
});

router.get("/product/q&a", (req, res) => {
   homeService.qnaForm(req, res);
});
router.get("/product/q&a", (req, res) => {
   homeService.getQna(req, res);
});


module.exports = router;