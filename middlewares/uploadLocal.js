const multer = require('multer');
const fs = require('fs');
const path = require('path');
const uuid4 = require('uuid4');

const uploads = {
    // m_id를 받아서 그에 맞는 로컬 경로에 업로드하도록 설정
    UPLOAD_PROFILE_IMG: (m_id) => {
        console.log("m_id : ", m_id);
        const upload = multer({
            storage: multer.memoryStorage(),  // 메모리 상에 파일 저장
            limits: { fileSize: 10 * 1024 * 1024 },  // 최대 파일 크기: 10MB
        });

        return async (req, res, next) => {
            await upload.single('upload')(req, res, async (err) => {
                if (err) return next(err);

                try {
                    if (req.file) {
                        // 사용자 아이디에 맞는 디렉토리 생성
                        const dirPath = path.join(__dirname, '../uploads/profiles', m_id);
                        if (!fs.existsSync(dirPath)) {
                            fs.mkdirSync(dirPath, { recursive: true });  // 디렉토리가 없으면 생성
                        }

                        // 파일의 확장자 추출
                        const extName = path.extname(req.file.originalname);
                        const fileName = `${uuid4()}${extName}`;  // 고유 파일 이름 생성

                        // 로컬 저장 경로
                        const filePath = path.join(dirPath, fileName);

                        // 파일을 로컬에 저장
                        fs.writeFileSync(filePath, req.file.buffer);

                        // 로컬 서버에서 접근할 수 있는 URL 경로 설정
                        req.filePath = `/uploads/profiles/${m_id}/${fileName}`;  // 예: /uploads/profiles/chanho/123e4567-e89b-12d3-a456-426614174000.jpg
                    }

                    next();  // 다음 미들웨어로 이동
                } catch (err) {
                    return next(err);  // 오류 발생 시 처리
                }
            });
        };
    }
};

module.exports = uploads;
