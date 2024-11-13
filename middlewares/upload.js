const multer = require('multer');
const SFTPClient = require('ssh2-sftp-client');
const { Readable } = require('stream');
const uuid4 = require('uuid4');
const path = require('path');

const uploads = {
    
    UPLOAD_PROFILE_IMG : () => {
        const upload = multer({
            storage: multer.memoryStorage(),
            limits: { fileSize: 10 * 1024 * 1024 },
        });

        return async (req, res, next) => {
            await upload.single('upload')(req, res, async (err) => {
                if (err) return next(err);

                const sftp = new SFTPClient();

                try {
                    await sftp.connect({
                        host: process.env.SFTP_HOST,
                        port: process.env.SFTP_PORT,
                        username: process.env.SFTP_USER,
                        password: process.env.SFTP_PASSWORD,
                    });

                    if (req.file) {
                        const uuid = uuid4();
                        const extName = path.extname(req.file.originalname);
                        const remoteDirectoryPath = `/home/profiles/${req.body.m_id}`;
                        const remoteFileName = `${uuid}${extName}`;
                        const remoteFilePath = `/home/profiles/${req.body.m_id}/${remoteFileName}`;

                        if (!(await sftp.exists(remoteDirectoryPath))) {
                            await sftp.mkdir(remoteDirectoryPath, true);

                            await sftp.chmod(remoteDirectoryPath, 0o777);
                        }

                        // Buffer를 사용하여 파일을 SFTP 서버로 전송 
                        await sftp.put(req.file.buffer, remoteFilePath);

                        // 파일의 URL 형식 경로를 저장
                        req.filePath = `http://breadcloud.ddns.net/profiles/${req.body.m_id}/${remoteFileName}`;

                        console.log('File uploaded, req.filePath:', req.filePath); // 추가된 로그
                    }

                    await sftp.end();
                    next();
                } catch (sftpErr) {
                    await sftp.end();
                    return next(sftpErr);
                }
            });
        };
    },
    CHAT_IMG_UPLOAD: () => {
        const upload = multer({
            storage: multer.memoryStorage(),
            limits: { fileSize: 100 * 1024 * 1024 },
        });
    
        return async (req, res, next) => {
            await upload.single('img')(req, res, async (err) => {
                if (err) {
                    console.error("Multer error:", err);
                    return next(err);
                }
    
                const sftp = new SFTPClient();
    
                try {
                    console.log("Connecting to SFTP...");
                    await sftp.connect({
                        host: process.env.SFTP_HOST,
                        port: 22,
                        username: process.env.SFTP_USER,
                        password: process.env.SFTP_PASSWORD,
                    });
    
                    // 단일 파일 업로드를 위해 req.file로 접근
                    if (req.file) {
                        const extName = Date.now() + path.extname(req.file.originalname);
                        // const remoteFileName = `${uuid}${extName}`;
                        const remoteFilePath = `/home/chat/${extName}`;
    
                        // 파일을 SFTP 서버로 업로드
                        await sftp.put(req.file.buffer, remoteFilePath);
                        console.log(`File uploaded to: ${remoteFilePath}`);
    
                        // 파일 URL을 req.filePaths에 저장
                        req.filePath = `http://breadcloud.ddns.net/chat/${extName}`;
                    }
    
                    await sftp.end();
                    console.log("SFTP connection closed.");
                    next();
                } catch (sftpErr) {
                    console.error("SFTP error:", sftpErr);
                    await sftp.end();
                    return next(sftpErr);
                }
            });
        };
    },
};

module.exports = uploads;
