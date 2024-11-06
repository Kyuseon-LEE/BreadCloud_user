const axios = require('axios');
const db = require('../db/db');
const TOSS_SECRET_KEY = 'test_sk_Z1aOwX7K8mOEjjYROMBAVyQxzvNP';
const tossService = require('./tossService');

exports.initiatePayment = async (req, res) => {
    const { orderId, amount, orderName, customerName } = req.body;

    try {
        // 결제 요청 보내기
        const response = await axios.post('https://api.tosspayments.com/v1/payments', {
            method: '카드',
            amount,
            orderId,
            orderName,
            successUrl: 'http://localhost:3000/api/toss/success', // 성공시 리다이렉트 URL
            failUrl: 'http://localhost:3000/api/toss/fail'       // 실패시 리다이렉트 URL
        }, {
            headers: {
                Authorization: `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`,
                'Content-Type': 'application/json'
            }
        });

        const paymentUrl = response.data.checkout?.url || response.data.paymentUrl;
        console.log('Toss 결제 URL 생성 성공:', paymentUrl);
        res.json({ paymentUrl });
    } catch (error) {
        console.error('[Toss Payment Error]', error.response ? error.response.data : error.message);
        res.status(500).json({ error: '결제 생성 중 오류 발생' });
    }
};

// 결제 성공 처리
exports.successPayment = (req, res) => {
    const { paymentKey, orderId, amount } = req.query;

    // 클라이언트에서 결제 확인을 위해 필요한 데이터를 결제 성공 페이지로 전달
    res.render('info/success', { paymentKey, orderId, amount });
};

// 결제 실패 처리
exports.failPayment = (req, res) => {
    res.render('info/fail', { message: '결제에 실패했습니다.' });
};

// 결제 확인
// tossController.js - 결제 확인
exports.confirmPayment = async (req, res) => {
    const { paymentKey, orderId, amount } = req.body;

    // 세션에서 m_no 가져오기
    const mNoFromUser = req.user?.M_NO;
    const mNoFromSession = req.session?.user?.m_no;
    const mNo = mNoFromUser || mNoFromSession;

    if (!mNo) {
        console.log('m_no가 없습니다. 로그인이 필요합니다.');
        return res.status(401).json({ error: '로그인이 필요합니다.' });
    }

    try {
        const paymentResult = await tossService.confirmPayment(paymentKey, orderId, amount);
        console.log('Toss 결제 검증 성공:', paymentResult);

        if (paymentResult.status === 'DONE') {
            // DB에 저장할 주문 정보 확인
            const query = `
                INSERT INTO TBL_ORDER 
                (M_NO, ORDER_ID, ORDER_NAME, ORDER_AMOUNT, RECIPIENT, PHONE, ZIPCODE, ADDRESS, ORDER_DATE)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
            `;

            const values = [
                mNo,
                paymentResult.orderId,
                paymentResult.orderName || '주문명 미입력',
                paymentResult.totalAmount,
                paymentResult.customerName || '받는 사람 미입력',
                paymentResult.phoneNumber || '전화번호 미입력',
                paymentResult.zipcode || '우편번호 미입력',
                paymentResult.address || '주소 미입력'
            ];

            db.query(query, values, (err, result) => {
                if (err) {
                    console.error('[Order Save Error - DB 저장 오류]', err);
                    console.log('쿼리 실패. 전달된 값:', values);
                    return res.status(500).json({ success: false, error: 'DB 저장 중 오류 발생' });
                }
                console.log("DB 저장 성공:", result);
                return res.json({ success: true, message: '결제가 완료되었습니다.' });
            });
        } else {
            return res.status(400).json({ success: false, error: '결제 상태가 완료되지 않았습니다.' });
        }
    } catch (error) {
        console.error('[Toss Payment Confirm Error]', error);
        return res.status(500).json({ success: false, error: '결제 확인 중 오류가 발생했습니다.' });
    }
};




