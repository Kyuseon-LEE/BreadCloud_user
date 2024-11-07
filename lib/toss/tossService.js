const axios = require('axios');
const TOSS_SECRET_KEY = 'test_sk_Z1aOwX7K8mOEjjYROMBAVyQxzvNP';

// 결제 생성 함수
exports.createPayment = async (orderId, amount, orderName, customerName) => {
    try {
        const response = await axios.post('https://api.tosspayments.com/v1/payments', {
            method: '카드',
            amount,
            orderId,
            orderName,
            successUrl: 'http://localhost:3000/api/success', // 성공시 리다이렉트할 URL
            failUrl: 'http://localhost:3000/api/fail'       // 실패시 리다이렉트할 URL
        }, {
            headers: {
                Authorization: `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`,
                'Content-Type': 'application/json'
            }
        });

        // 응답 구조에 따라 URL 위치 확인
        const paymentUrl = response.data.checkout?.url || response.data.paymentUrl; // 응답에 따라 조정
        console.log('Toss 결제 URL 생성 성공:', paymentUrl);
        return paymentUrl;
    } catch (error) {
        console.error('[Toss Payment Error]', error.response ? error.response.data : error.message);
        throw new Error('결제 생성 중 오류 발생');
    }
};

// 결제 확인 함수
exports.confirmPayment = async (paymentKey, orderId, amount) => {
    try {
        const response = await axios.post('https://api.tosspayments.com/v1/payments/confirm', {
            paymentKey,
            orderId,
            amount
        }, {
            headers: {
                Authorization: `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Toss 결제 검증 성공:', response.data);
        return response.data;
    } catch (error) {
        console.error('[Toss Payment Confirm Error]', error.response ? error.response.data : error.message);
        throw new Error('결제 확인 중 오류 발생');
    }
};
