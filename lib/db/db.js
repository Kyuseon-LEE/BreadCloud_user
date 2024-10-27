const express = require('express');
const app = express();
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2');

app.use(express.static(path.join(__dirname, 'csv')));

let envPath;

if (process.env.NODE_ENV === 'prod') {
  envPath = path.resolve(__dirname, '../../config/.env.prod');

} else if (process.env.NODE_ENV === 'local') {
  envPath = path.resolve(__dirname, '../../config/.env.local');

} else if (process.env.NODE_ENV === 'dev') {
  envPath = path.resolve(__dirname, '../../config/.env.dev');

} else {
  throw new Error(`NODE_ENV 설정이 필요합니다`);
}

dotenv.config({ path: envPath });

const DB = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
});

DB.connect(err => {
  if (err) {
    console.error('DB CONNECTION ERROR', err);
    return;
  }
  console.log('DB Connected');
});

// CSV 파일 경로
const filePath = './csv/bread.csv';

// CSV 파일 읽기 및 MySQL 삽입
function processRow(row) {
  return new Promise((resolve, reject) => {
    const checkQuery = 'SELECT * FROM TBL_BREAD WHERE B_NAME = ?';

    DB.query(checkQuery, [row.B_NAME], (err, results) => {
      if (err) {
        console.error('Error checking data:', err);
        return reject(err);
      }

      if (results.length > 0) {
        console.log(`Duplicate entry for B_NAME: ${row.B_NAME}. Skipping insert.`);
        return resolve();
      } else {
        const query = `INSERT INTO TBL_BREAD (
          B_NAME, B_PRICE, B_CATEGORY, B_RANK, B_IMG_NAME1, B_IMG_NAME2, 
          B_IMG_NAME3, B_DETAIL_IMG_NAME, AL_NO, B_WEIGHT, B_IS_SOLD_OUT, 
          B_USED_LIMIT, B_MADE_DATE, SM_NO, B_ORIGIN, B_LIMIT_SALES_COUNT, B_INVENTORY
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const values = [
          row.B_NAME, row.B_PRICE, row.B_CATEGORY, row.B_RANK, row.B_IMG_NAME1, 
          row.B_IMG_NAME2, row.B_IMG_NAME3 || null, row.B_DETAIL_IMG_NAME, row.AL_NO, 
          row.B_WEIGHT, row.B_IS_SOLD_OUT, row.B_USED_LIMIT, row.B_MADE_DATE, 
          row.SM_NO, row.B_ORIGIN, row.B_LIMIT_SALES_COUNT, row.B_INVENTORY
        ];

        DB.query(query, values, (err, result) => {
          if (err) {
            console.error('Error inserting data:', err);
            return reject(err);
          } else {
            console.log('Row inserted:', result);
            return resolve();
          }
        });
      }
    });
  });
}

// 모든 행 처리 후 MySQL 연결 종료
async function processCSV() {
  const promises = [];
  
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => {
      promises.push(processRow(row));
    })
    .on('end', async () => {
      try {
        await Promise.all(promises); 
        console.log('CSV file successfully processed');
      } catch (err) {
        console.error('Error processing CSV file:', err);
      }
    });
}

process.on('exit', () => {
  console.log('Shutting down, closing MySQL connection.');
  DB.end(); 
});

processCSV();

module.exports = DB;