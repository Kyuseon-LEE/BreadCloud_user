const DB = require('../db/db');

const chatDao = {
    insertMessage : (req, res) => {
        // let post = req.body;
        // let m_id = post.M_ID;
        let message = req.body.message;
        console.log('[chatDao]message--->', message);
        let imgName = req.file ? req.file.filename : null;

        let sql = `INSERT INTO TBL_CHATTING(CHAT_MESSAGE, CHAT_IMG_NAME) VALUES(?, ?)`;

        DB.query(sql, [message, imgName], (err, result) => {
            if(err) {
                console.log("데이터베이스 삽입 에러 : ", err);
                return res.status(500).send({error : '데이터베이스 삽입 에러 발생'});
            } else {
                // console.log("클라이언트에 반환되는 값", message);
                // console.log("클라이언트에 반환되는 값", imgName);
                res.status(200).json({message, imgName});
            }
        })
    }
}

module.exports = chatDao;