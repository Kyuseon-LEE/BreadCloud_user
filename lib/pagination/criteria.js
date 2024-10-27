// criteria.js
const Criteria = (function() {
    let pageNum = 1;
    let amount = 4;
    let skip = 0;

    const calculateSkip = () => (pageNum - 1) * amount;

    return {
        getPageNum: () => pageNum,
        getAmount: () => amount,
        getSkip: () => {
            skip = calculateSkip();
            return skip;
        },
        setPageNum: (num) => {
            pageNum = num || 1; // 기본값 적용
            skip = calculateSkip();
        },
        setAmount: (amt) => {
            amount = amt || 4; // 기본값 적용
            skip = calculateSkip();
        },
    };
})();

module.exports = Criteria;
