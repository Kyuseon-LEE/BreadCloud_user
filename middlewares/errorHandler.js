// 404 에러 처리 미들웨어
function handle404(req, res, next) {
    res.status(404).render('error/404');  // 'error/404' 템플릿을 렌더링
}

// 500 에러 처리 미들웨어
function handle500(err, req, res, next) {
    console.error(err.stack);  // 에러 로그 출력
    res.status(500).render('error/500');  // 'error/500' 템플릿을 렌더링
}

module.exports = {
    handle404,
    handle500
};
