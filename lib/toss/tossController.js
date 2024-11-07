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
exports.confirmPayment = async (req, res) => {
    const { paymentKey, orderId, amount, quantities, productIds, productPrices, recipient, phoneNumber, zipcode, address, deliveryMessage } = req.body;
    const mNo = req.user?.M_NO || req.session?.user?.m_no;

    if (!mNo) {
        console.log('m_no가 없습니다. 로그인이 필요합니다.');
        return res.status(401).json({ error: '로그인이 필요합니다.' });
    }

    if (!Array.isArray(quantities) || quantities.length === 0 || !Array.isArray(productIds) || !Array.isArray(productPrices)) {
        console.log('수량 정보가 잘못되었습니다. 전달된 데이터:', req.body);
        return res.status(400).json({ error: '수량 정보가 잘못되었습니다.' });
    }

    try {
        const paymentResult = await tossService.confirmPayment(paymentKey, orderId, amount);
        console.log('Toss 결제 검증 성공:', paymentResult);

        if (paymentResult.status === 'DONE') {
            const insertOrderQuery = `
                INSERT INTO TBL_ORDER 
                (M_NO, ORDER_ID, ORDER_NAME, ORDER_AMOUNT, RECIPIENT, PHONE, ZIPCODE, ADDRESS, DELIVERY_MESSAGE, ORDER_DATE)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
            `;
            const orderValues = [mNo, orderId, paymentResult.orderName || '주문명 미입력', amount, recipient, phoneNumber, zipcode, address, deliveryMessage || ''];

            db.query(insertOrderQuery, orderValues, (err, orderResult) => {
                if (err) {
                    console.error('[Order Save Error - DB 저장 오류]', err);
                    return res.status(500).json({ error: 'DB 저장 중 오류 발생' });
                }

                const orderNo = orderResult.insertId;
                const insertOrderItemsQuery = `
                    INSERT INTO TBL_ORDER_ITEMS (ORDER_NO, B_NO, QUANTITY, PRICE)
                    VALUES (?, ?, ?, ?)
                `;
                
                productIds.forEach((productId, index) => {
                    if (productId !== null) {
                        const orderItemValues = [orderNo, productId, quantities[index], productPrices[index] * quantities[index]];

                        db.query(insertOrderItemsQuery, orderItemValues, (err, itemResult) => {
                            if (err) {
                                console.error('[Order Items Save Error - DB 저장 오류]', err);
                            } else {
                                console.log('주문 상품 정보 저장 성공:', itemResult);

                                const updateInventoryQuery = `
                                    UPDATE TBL_BREAD
                                    SET B_INVENTORY = B_INVENTORY - ?
                                    WHERE B_NO = ?
                                `;
                                db.query(updateInventoryQuery, [quantities[index], productId], (err, inventoryResult) => {
                                    if (err) {
                                        console.error('[Inventory Update Error - DB 저장 오류]', err);
                                    } else {
                                        console.log('재고 업데이트 성공:', inventoryResult);

                                        // TBL_WISHLIST에서 주문된 항목 삭제
                                        const deleteWishlistQuery = `
                                            DELETE FROM TBL_WISHLIST
                                            WHERE M_NO = ? AND B_NO = ?
                                        `;
                                        db.query(deleteWishlistQuery, [mNo, productId], (err, deleteResult) => {
                                            if (err) {
                                                console.error('[Wishlist Delete Error - DB 삭제 오류]', err);
                                            } else {
                                                console.log('위시리스트 항목 삭제 성공:', deleteResult);
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    }
                });

                res.json({ success: true, message: '결제가 완료되었습니다.' });
            });
        } else {
            return res.status(400).json({ success: false, error: '결제 상태가 완료되지 않았습니다.' });
        }
    } catch (error) {
        console.error('[Toss Payment Confirm Error]', error);
        res.status(500).json({ error: '결제 확인 중 오류가 발생했습니다.' });
    }
};
