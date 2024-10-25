const DB = require('../db/db');

const homeService = {
    home: (req, res) => {
        const sql = 'SELECT * FROM TBL_BREAD';
        
        DB.query(sql, (err, results) => {
            if (err) throw err;

            res.render('home/home', {
                loginedMember: req.user,
                breads: results
            });
        });
    },
    
    product: (req, res) => {
        const b_no = req.query.no;
        let sql = 'SELECT * FROM TBL_BREAD';
        const params = [];
    
        if (b_no) {
            sql += ' WHERE B_NO = ?';
            params.push(b_no);
        }
    
        DB.query(sql, params, (err, results) => {
            if (err) throw err;
    
            res.render('product/product', {
                loginedMember: req.user,
                breads: results
            });
        });
    },
    
};

module.exports = homeService;
