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
            successUrl: 'http://localhost:3000/api/toss/success',
            failUrl: 'http://localhost:3000/api/toss/fail'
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
    res.render('info/success', { paymentKey, orderId, amount });
};

// 결제 실패 처리
exports.failPayment = (req, res) => {
    res.render('info/fail', { message: '결제에 실패했습니다.' });
};

// 결제 확인
exports.confirmPayment = async (req, res) => {
    console.log("전체 요청 데이터:", req.body);

    const {
        paymentKey,
        orderId,
        amount,
        quantities,
        productIds,
        productPrices,
        recipient,
        phoneNumber,
        zipcode,
        address,
        deliveryMessage,
        usedPoints // 사용한 적립금
    } = req.body;

    console.log("서버에서 받은 usedPoints:", usedPoints); // 서버에서 적립금 로그 추가

    // 기본값 설정: usedPoints가 유효하지 않으면 0으로 설정
    const validUsedPoints = parseInt(usedPoints, 10) || 0;
    console.log("유효한 적립금 (validUsedPoints):", validUsedPoints);
    
    const mNo = req.user?.M_NO || req.session?.user?.m_no;

    if (!mNo) {
        console.log('m_no가 없습니다. 로그인이 필요합니다.');
        return res.status(401).json({ error: '로그인이 필요합니다.' });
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

            db.query(insertOrderQuery, orderValues, async (err, orderResult) => {
                if (err) {
                    console.error('[Order Save Error - DB 저장 오류]', err);
                    return res.status(500).json({ error: 'DB 저장 중 오류 발생' });
                }

                const orderNo = orderResult.insertId;
                let totalPoints = 0;

                const promises = productIds.map((productId, index) => {
                    if (productId !== null) {
                        const orderItemValues = [orderNo, productId, quantities[index], productPrices[index] * quantities[index]];

                        return new Promise((resolve, reject) => {
                            db.query(`
                                INSERT INTO TBL_ORDER_ITEMS (ORDER_NO, B_NO, QUANTITY, PRICE)
                                VALUES (?, ?, ?, ?)`,
                                orderItemValues,
                                (err, itemResult) => {
                                    if (err) {
                                        console.error('[Order Items Save Error - DB 저장 오류]', err);
                                        return reject(err);
                                    }

                                    db.query(`
                                        SELECT B_POINT FROM TBL_BREAD WHERE B_NO = ?`,
                                        [productId],
                                        (err, pointResult) => {
                                            if (err) {
                                                console.error('[B_POINT Fetch Error]', err);
                                                return reject(err);
                                            }

                                            const bPoint = pointResult[0]?.B_POINT || 0;
                                            totalPoints += bPoint * quantities[index];

                                            // 재고 업데이트
                                            db.query(`
                                                UPDATE TBL_BREAD
                                                SET B_INVENTORY = GREATEST(B_INVENTORY - ?, 0)
                                                WHERE B_NO = ?`,
                                                [quantities[index], productId],
                                                (err, inventoryUpdateResult) => {
                                                    if (err) {
                                                        console.error('[Inventory Update Error]', err);
                                                        return reject(err);
                                                    }

                                                    // 위시리스트 항목 삭제
                                                    db.query(`
                                                        DELETE FROM TBL_WISHLIST
                                                        WHERE M_NO = ? AND B_NO = ?`,
                                                        [mNo, productId],
                                                        (err, deleteResult) => {
                                                            if (err) {
                                                                console.error('[Wishlist Delete Error - DB 삭제 오류]', err);
                                                                return reject(err);
                                                            }
                                                            resolve();
                                                        }
                                                    );
                                                }
                                            );
                                        }
                                    );
                                }
                            );
                        });
                    }
                });

                await Promise.all(promises);

                // 적립금 업데이트: usedPoints와 totalPoints 기본값 확인 후 처리
                db.query(`
                    UPDATE TBL_MEMBER
                    SET M_POINT = GREATEST(M_POINT - ?, 0) + ?
                    WHERE M_NO = ?`,
                    [validUsedPoints, totalPoints, mNo],
                    (err, pointResult) => {
                        if (err) {
                            console.error('[Member Point Update Error]', err);
                            return res.status(500).json({ error: 'M_POINT 업데이트 오류 발생' });
                        }
                        console.log(`Updated M_POINT for M_NO: ${mNo}, Points Deducted: ${validUsedPoints}, Points Added: ${totalPoints}`);
                        res.json({ success: true, message: '결제가 완료되었습니다.' });
                    }
                );
            });
        } else {
            return res.status(400).json({ success: false, error: '결제 상태가 완료되지 않았습니다.' });
        }
    } catch (error) {
        console.error('[Toss Payment Confirm Error]', error);
        res.status(500).json({ error: '결제 확인 중 오류가 발생했습니다.' });
    }
};
