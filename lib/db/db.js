const DBs = require('./dbs.js');
const DB = DBs.DB_DEV();
DB.connect();

module.exports = DB;