const notionService = require('./notionService');

const notionController = {
    showNotionPage: (req, res) => {
        console.log("showNotionPage()");

        res.render('notion/faq', {loginedMember : req.user});

    },

    getList: (req, res) => {
        console.log("[notionController] getList()");

        const category = req.body.category;
        const pageNum = parseInt(req.body.pageNum) || 1;
        const amount = parseInt(req.body.amount) || 10;

        notionService.getList(req, res, pageNum, amount, category);
    },


}

module.exports = notionController;
