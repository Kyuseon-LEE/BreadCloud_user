require('dotenv').config({path: '.env.email_info'});

const nodemailer = require('nodemailer');

const sendMail = (toMail, tempPassword) => {
    console.log('이메일을 보낼 주소: ', toMail);

    const transporter = nodemailer.createTransport({
        service: 'gmail', 
        host: 'smtp.gmail.com', 
        port: 587, // TLS 연결을 위한 포트
        secure: false, // STARTTLS 사용
        auth: {
            user: process.env.EMAIL_USER, // 발신자 이메일
            pass: process.env.EMAIL_PASS, // gmail 앱 비밀번호
        },
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,   // 발신자 이메일
        to: toMail, // service에서 받은 member.M_MAIL 사용
        subject: '임시 비밀번호 발급 안내', 
        text: `안녕하세요, 요청하신 임시 비밀번호는 ${tempPassword} 입니다.`
    };

    return transporter.sendMail(mailOptions)
        .then(() => {
            console.log('이메일 발송 성공');
        })
        .catch(error => {
            console.error('이메일 발송 실패: ', error);
            return Promise.reject({message: '이메일 발송 중 오류가 발생했습니다.', status: 500});
        });
};

module.exports = sendMail;