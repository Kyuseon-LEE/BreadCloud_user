const DB = require('../db/db');

chatDao = {

    joinChatRoom : (req ,res) => {
        const userId = req.user.M_ID || req.user.M_KAKAO_ID || req.user.M_GOOGLE_ID;

        let sql = `SELECT * FROM TBL_CHAT_ROOM WHERE CH_ROOM_ID = ?`;
        DB.query(sql, [userId], (err, result) => {
            if(err) {
                console.log("채팅방 조회 에러", err);
                return res.status(500).send({err : '채팅방 조회에 오류가 발생했습니다.'});
            } else if (result.length > 0) {
                res.status(200).json({chatRoomId: userId, message : '채팅방이 이미 존재합니다.'});
            } else {
                //만약 채팅방이 존재하지 않는다면
                let sql = `INSERT INTO TBL_CHAT_ROOM (CH_ROOM_ID) VALUES(?)`;
                DB.query(sql, [userId], (err, result) => {
                    if(err) {
                        console.log("채팅방 생성에 오류가 발생했습니다.", err);
                        return res.status(500).send({err : '채팅방 생성에 오류가 발생했습니다.'});
                    } else {
                        console.log("성공적으로 채팅방이 생성되었습니다.");
                        res.status(200).json({ chatRoomId: userId, message: '새로운 채팅방이 생성되었습니다.' });
                    }
                })
            }
        })

    },

    insertMessage : (req, res) => {
        console.log('isUser', req.user.M_ID)
        let post = req.body;
        let message = post.message;
        let chatRoomId = post.chatRoomId;
        console.log("chatRoomId", chatRoomId);
        console.log("message", message);
        console.log("전체", post);

        // req.file에서 파일 데이터 추출
        let imageUrl = req.filePath ? req.filePath : null; 
        console.log("imageUrl", imageUrl);

        let userId = req.user.M_ID || req.user.M_KAKAO_ID || req.user.M_GOOGLE_ID;
        let userColumn = req.user.M_ID ? 'M_ID' : req.user.M_KAKAO_ID ? 'M_KAKAO_ID' : 'M_GOOGLE_ID';

        let sql = `INSERT INTO TBL_CHAT(${userColumn}, CHAT_MESSAGE, CHAT_IMG_URL, CH_ROOM_ID) VALUES (?, ?, ?, ?)`;
        let status = [userId, message, imageUrl, chatRoomId];

        DB.query(sql, status, (err, result) => {
            if(err) {
                console.log("데이터베이스 삽입 에러 : ", err);
                return res.status(500).send({error : '데이터베이스 삽입 에러 발생'});
            } else {
                // console.log("클라이언트에 반환되는 값", message);
                // console.log("클라이언트에 반환되는 값", imgName);
                res.status(200).json({message, imageUrl, chatRoomId, isUser : req.user});
            }
        })
    },

    selectMessage : (req, res) => {

        let userId = req.user.M_ID || req.user.M_KAKAO_ID || req.user.M_GOOGLE_ID;
        let userColumn = req.user.M_ID ? 'M_ID' : req.user.M_KAKAO_ID ? 'M_KAKAO_ID' : 'M_GOOGLE_ID';

        const sql = `
        SELECT 
          chat_message,
          CASE 
            WHEN chat_img_url IS NOT NULL THEN chat_img_url 
            ELSE NULL 
          END AS chat_img_url
        FROM TBL_CHAT
        WHERE ${userColumn} = ?;
      `;

        DB.query(sql, [userId], (err, result) => {
            if(err) {
                console.log("데이터베이스 메시지 가져오기 에러 : ", err);
                return res.status(500).send({error : '데이터베이스 메시지 가져오기 에러 발생'});
            } else {
                // console.log("클라이언트에 반환되는 값", message);
                // console.log("클라이언트에 반환되는 값", imgName);
                console.log('[chatDao -> selectMessage] getAllmessage', result);
                res.status(200).json({message : result, isUser : req.user});
            }
        })
    },
    
    getBotMessage : (req, res) => {
        let message = req.body.message;
        let chatRoomId = req.body.chatRoomId;

        console.log("message######", message)
        let sql = `
                    SELECT BOT_RES_MESSAGE
                    FROM TBL_CHAT_BOT
                    WHERE MATCH (CHAT_MESSAGE) AGAINST (? IN NATURAL LANGUAGE MODE)
                    ORDER BY RAND()
                    LIMIT 1;
    `;
        //like를 사용하면 값을 가져오지만 인덱싱으로 좀더 빠르게 수정할 수 있도록 하고싶음
        DB.query(sql, [message], (err, result) => {
            if(err) {
                console.log("err", err)
                res.status(500).send({err : '챗봇 메시지를 가져오는거에 대한 에러발생'});
            } else {
                console.log("가져온 챗봇의 메시지", result)
                if (result && result.length > 0) {
                    // 데이터가 존재하면 첫 번째 메시지를 반환
                    res.status(200).json({
                        BOT_RES_MESSAGE: result[0].BOT_RES_MESSAGE
                    });
                } else {
                    // 데이터가 없는 경우
                    res.status(404).json({
                        BOT_RES_MESSAGE: "적절한 답변을 찾을 수 없습니다. 다시 시도해주세요."
                    });
                }
            }
        })
    }

    
}

module.exports = chatDao;