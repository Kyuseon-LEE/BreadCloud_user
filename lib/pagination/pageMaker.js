const Criteria = require("./criteria");

const createPageMaker = (total) => {
    const endPage = Math.ceil(Criteria.getPageNum() / 10.0) * 10;
    const startPage = endPage - 9;

    const realEnd = Math.ceil(total / Criteria.getAmount());
    const prev = startPage > 1;
    const next = endPage < realEnd;

    let totalPage = Math.ceil(total / Criteria.getAmount());

    return {
        startPage,
        endPage,
        prev,
        next,
        total,
        totalPage,
        criteria: {
            pageNum: Criteria.getPageNum(),
            amount: Criteria.getAmount(),
            skip: Criteria.getSkip(),
        },
    };
};

module.exports = createPageMaker;
