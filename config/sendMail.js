const nodemailer = require('nodemailer');

const sendMail = (toMail, tempPassword) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail', 
        auth: {
            user: '', // 발신자 이메일
            pass: '', // 발신자 이메일 비밀번호
        },
    });

    const mailOptions = {
        from: '',   // 발신자 이메일
        to: toMail, 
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