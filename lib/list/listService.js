const DB = require('../db/db');

const listService = {
    bread: (req, res) => {
        const sql = 'SELECT * FROM TBL_BREAD';
        
        DB.query(sql, (err, results) => {
            if (err) throw err;

            res.render('category/bread', {
                loginedMember: req.user,
                breads: results
            });
        });
    },
    cake: (req, res) => {
        const sql = 'SELECT * FROM TBL_BREAD';
        
        DB.query(sql, (err, results) => {
            if (err) throw err;

            res.render('category/cake', {
                loginedMember: req.user,
                breads: results
            });
        });
    },
    sandwich: (req, res) => {
        const sql = 'SELECT * FROM TBL_BREAD';
        
        DB.query(sql, (err, results) => {
            if (err) throw err;

            res.render('category/sandwich', {
                loginedMember: req.user,
                breads: results
            });
        });
    },
};


module.exports = listService;
