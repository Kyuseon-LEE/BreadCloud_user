const mysql = require('mysql2');

// 규선 작업용 db
const DBs = {
    DB_LOCAL: () => {
        return mysql.createConnection({
            host: 'localhost',
            port: '3306',
            user: 'root',
            password: '1234',
            database: 'DB_G_TEST', 
            dateStrings: true,
        });
    },
}

module.exports = DBs;