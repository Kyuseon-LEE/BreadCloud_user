const tossService = require('./tossService');
const db = require('../db/db');

exports.initiatePayment = async (req, res) => {
    const { orderId, amount, orderName, customerName, address, phoneNumber, zipcode, recipient, wishlist } = req.body;
   
    console.log('Initiate Payment 요청 데이터:', req.body); // 요청 데이터 확인

     // 현재 로그인한 사용자의 m_no 값 가져오기
     const mNo = req.session?.user?.m_no;

     console.log('Initiate Payment 요청 데이터:', {
         ...req.body,
         m_no: mNo // m_no 값 추가
     });

    try {
        const paymentUrl = await tossService.createPayment(orderId, amount, orderName, customerName);
        console.log('결제 URL:', paymentUrl);

        if (paymentUrl) {
            res.json({ paymentUrl });
        } else {
            res.status(500).json({ error: '결제 준비에 실패했습니다.' });
        }
    } catch (error) {
        console.error('[Toss Payment Error]', error);
        res.status(500).json({ error: '결제 처리 중 오류가 발생했습니다.' });
    }
};
exports.confirmPayment = async (req, res) => {
    const { paymentKey, orderId, amount } = req.body;
    const mNo = req.session?.user?.m_no;

    if (!mNo) {
        console.error('[Order Save Error] 로그인된 사용자 정보가 없습니다.');
        return res.status(401).json({ error: '로그인이 필요합니다.' });
    }

    console.log('DB 저장 시작: Received mNo:', mNo);

    try {
        const paymentResult = await tossService.confirmPayment(paymentKey, orderId, amount);
        console.log('Toss 결제 확인 성공:', paymentResult);

        const query = `
            INSERT INTO TBL_ORDER 
            (M_NO, ORDER_ID, ORDER_NAME, ORDER_AMOUNT, RECIPIENT, PHONE, ZIPCODE, ADDRESS, ORDER_DATE)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `;
        
        const values = [
            mNo,
            orderId,
            paymentResult.orderName || '주문명 미입력',
            amount,
            paymentResult.customerName || '받는 사람 미입력',
            paymentResult.phoneNumber || '전화번호 미입력',
            paymentResult.zipcode || '우편번호 미입력',
            paymentResult.address || '주소 미입력'
        ];

        db.query(query, values, (err, result) => {
            if (err) {
                console.error('[Order Save Error - DB 저장 오류]', err);
                console.log('DB 저장 쿼리:', query);
                console.log('전달된 값:', values);
                return res.status(500).json({ error: 'DB 저장 중 오류 발생' });
            }
            console.log('Order saved successfully:', result);
            res.json({ success: true, message: '결제가 완료되었습니다.' });
        });
    } catch (error) {
        console.error('[Toss Payment Confirm Error]', error);
        res.status(500).json({ error: '결제 확인 중 오류가 발생했습니다.' });
    }
};

