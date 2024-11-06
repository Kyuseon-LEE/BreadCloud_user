const axios = require('axios');
const TOSS_SECRET_KEY = 'test_sk_Z1aOwX7K8mOEjjYROMBAVyQxzvNP';

exports.createPayment = async (orderId, amount, orderName, customerName) => {
    try {
        const response = await axios.post('https://api.tosspayments.com/v1/payments', {
            method: '카드',
            amount,
            orderId,
            orderName,
            successUrl: 'http://localhost:3000/api/success',
            failUrl: 'http://localhost:3000/api/fail'
        }, {
            headers: {
                Authorization: `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Toss 결제 URL 생성 성공:', response.data.checkout.url);
        return response.data.checkout.url;
    } catch (error) {
        console.error('[Toss Payment Error]', error.response ? error.response.data : error.message);
        throw new Error('결제 생성 중 오류 발생');
    }
};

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
