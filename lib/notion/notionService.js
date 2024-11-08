const notionDao = require('./notionDao');

const notionService = {
   getList: (req, res, pageNum, amount, category) => {
       console.log('[notionService] getList');
       notionDao.getList(req, res, pageNum, amount, category);
   },
   
}

module.exports = notionService;
