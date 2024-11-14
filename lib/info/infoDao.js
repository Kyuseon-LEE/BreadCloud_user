const DB = require('../db/db');

const infoDao = {
    addToWishlist: function (memberId, breadId, quantity, callback) {
        const query = `
            INSERT INTO TBL_WISHLIST (M_NO, B_NO, WL_QUANTITY, WL_DATE) 
            VALUES (?, ?, IFNULL(?, 1), NOW()) 
            ON DUPLICATE KEY UPDATE WL_QUANTITY = IFNULL(?, 1), WL_DATE = NOW()
        `;
        const params = [memberId, breadId, quantity, quantity];
        DB.query(query, params, function (error, result) {
            if (error) {
                console.error("[addToWishlist] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, result);
        });
    },

    getWishlist: function (memberId, callback) {
        const query = `
            SELECT b.B_NO, b.B_NAME, b.B_PRICE, b.B_IMG_NAME1, b.B_LIMIT_SALES_COUNT, w.WL_QUANTITY 
            FROM TBL_WISHLIST w 
            JOIN TBL_BREAD b ON w.B_NO = b.B_NO 
            WHERE w.M_NO = ?
            ORDER BY w.WL_DATE DESC
        `;
        const params = [memberId];

        DB.query(query, params, function (error, results) {
            if (error) {
                console.error("[getWishlist] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    addToCart: function (memberId, breadId, callback) {
        const query = `
            INSERT INTO TBL_WISHLIST (M_NO, B_NO) 
            VALUES (?, ?) 
            ON DUPLICATE KEY UPDATE WL_DATE = NOW()`;

        const params = [memberId, breadId];

        DB.query(query, params, function (error, result) {
            if (error) {
                console.error("[addToCart] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, result);
        });
    },
     updateQuantity: function (memberId, itemNo, quantity, callback) {
        const query = `
            UPDATE TBL_WISHLIST 
            SET WL_QUANTITY = ? 
            WHERE M_NO = ? AND B_NO = ?
        `;
        const params = [quantity, memberId, itemNo];

        DB.query(query, params, function (error, result) {
            if (error) {
                console.error("[updateQuantity] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, result);
        });
    },
    getSelectedItemsByWLNo: function (memberId, selectedItems, callback) {
        const placeholders = selectedItems.map(() => '?').join(',');
        const query = `
            SELECT w.WL_NO, b.B_NO, b.B_NAME, b.B_PRICE, b.B_IMG_NAME1, w.WL_QUANTITY 
            FROM TBL_WISHLIST w 
            JOIN TBL_BREAD b ON w.B_NO = b.B_NO 
            WHERE w.M_NO = ? AND b.B_NO IN (${placeholders})
        `;
    
        const params = [memberId, ...selectedItems];
        DB.query(query, params, function (error, results) {
            if (error) {
                console.error("[getSelectedItemsByWLNo] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, results);
        });
    },
    
    
    getProductById: function (breadId, callback) {
        const query = `
            SELECT B_NO, B_NAME, B_PRICE, B_IMG_NAME1, B_LIMIT_SALES_COUNT 
            FROM TBL_BREAD 
            WHERE B_NO = ?
        `;
        const params = [breadId];
    
        // 쿼리 및 파라미터 확인 로그 추가
        console.log("Executing query:", query);
        console.log("With params:", params);
    
        DB.query(query, params, function (error, results) {
            if (error) {
                console.error("[getProductById] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, results[0]);
        });
    },

    getOrderInquiry: function (memberId, callback) {
        const query = `
            SELECT 
                o.ORDER_NO, o.ORDER_ID, o.ORDER_NAME, o.ORDER_AMOUNT, o.ORDER_DATE,
                o.RECIPIENT, o.PHONE, o.ZIPCODE, o.ADDRESS, o.DELIVERY_MESSAGE,
                oi.ORDER_STATUS, oi.ORDER_ITEM_NO, oi.B_NO, oi.QUANTITY, oi.PRICE,
                b.B_IMG_NAME1, b.B_NAME
            FROM 
                TBL_ORDER o
            JOIN 
                TBL_ORDER_ITEMS oi ON o.ORDER_NO = oi.ORDER_NO
            JOIN 
                TBL_BREAD b ON oi.B_NO = b.B_NO
            WHERE 
                o.M_NO = ?
            ORDER BY 
                oi.ORDER_ITEM_NO DESC;
        `;
        const params = [memberId];
        DB.query(query, params, function (error, results) {
            if (error) {
                console.error("[getOrderInquiry] SQL Error:", error);
                return callback(error, null);
            }
    
            const groupedOrders = {};
            results.forEach(order => {
                if (!groupedOrders[order.ORDER_NO]) {
                    groupedOrders[order.ORDER_NO] = { ...order, items: [] };
                }
                groupedOrders[order.ORDER_NO].items.push(order);
            });
    
            callback(null, groupedOrders);
        });
    },

    // updateOrderItemQuantity: function (memberId, orderItemNo, quantity, callback) {
    //     const query = `
    //         UPDATE TBL_ORDER_ITEMS 
    //         SET QUANTITY = ? 
    //         WHERE ORDER_ITEM_NO = ? 
    //         AND EXISTS (
    //             SELECT 1 FROM TBL_ORDER 
    //             WHERE ORDER_NO = TBL_ORDER_ITEMS.ORDER_NO 
    //             AND M_NO = ?
    //         )
    //     `;
    //     const params = [quantity, orderItemNo, memberId];
    
    //     DB.query(query, params, function (error, result) {
    //         if (error) {
    //             console.error("[updateOrderItemQuantity] SQL Error:", error);
    //             return callback(error, null);
    //         }
    //         callback(null, result);
    //     });
    // },

    updateOrderItemQuantity: function (memberId, orderItemNo, newQuantity, callback) {
        const getOrderDetailsQuery = `
            SELECT b.B_PRICE, b.B_POINT, oi.QUANTITY, oi.B_NO, o.ORDER_NO
            FROM TBL_BREAD b
            JOIN TBL_ORDER_ITEMS oi ON b.B_NO = oi.B_NO
            JOIN TBL_ORDER o ON o.ORDER_NO = oi.ORDER_NO
            WHERE oi.ORDER_ITEM_NO = ?
        `;
    
        DB.query(getOrderDetailsQuery, [orderItemNo], function (error, results) {
            if (error) {
                console.error("[updateOrderItemQuantity - getOrderDetailsQuery] SQL Error:", error);
                return callback(error, null);
            }
    
            if (results.length === 0) {
                return callback(new Error("주문 항목을 찾을 수 없습니다."), null);
            }
    
            const { B_PRICE: bPrice, B_POINT: bPoint, QUANTITY: currentQuantity, B_NO: bNo, ORDER_NO: orderNo } = results[0];
            const quantityDifference = newQuantity - currentQuantity;
            const totalPrice = bPrice * newQuantity;
            const pointsDifference = bPoint * quantityDifference;
    
            // Update the order item with new quantity and price
            const updateItemQuery = `
                UPDATE TBL_ORDER_ITEMS 
                SET QUANTITY = ?, PRICE = ?
                WHERE ORDER_ITEM_NO = ? 
                AND EXISTS (
                    SELECT 1 FROM TBL_ORDER 
                    WHERE ORDER_NO = TBL_ORDER_ITEMS.ORDER_NO 
                    AND M_NO = ?
                )
            `;
            const updateParams = [newQuantity, totalPrice, orderItemNo, memberId];
    
            DB.query(updateItemQuery, updateParams, function (error) {
                if (error) {
                    console.error("[updateOrderItemQuantity - updateItemQuery] SQL Error:", error);
                    return callback(error, null);
                }

                // Update the member points
                const updateMemberPointsQuery = `
                    UPDATE TBL_MEMBER 
                    SET M_POINT = M_POINT + ? 
                    WHERE M_NO = ?
                `;
                DB.query(updateMemberPointsQuery, [pointsDifference, memberId], function (error) {
                    if (error) {
                        console.error("[updateMemberPointsQuery] SQL Error:", error);
                        return callback(error, null);
                    }

                    // Update the total order amount
                    infoDao.updateOrderTotalAmount(orderItemNo, callback);
                });
            });
        });
    },
    
    updateOrderTotalAmount: function (orderItemNo, callback) {
        const getOrderNoQuery = `
            SELECT ORDER_NO FROM TBL_ORDER_ITEMS WHERE ORDER_ITEM_NO = ?
        `;
    
        DB.query(getOrderNoQuery, [orderItemNo], function (error, results) {
            if (error) {
                console.error("[updateOrderTotalAmount - getOrderNoQuery] SQL Error:", error);
                return callback(error, null);
            }
    
            if (results.length === 0) {
                return callback(new Error("주문 항목을 찾을 수 없습니다."), null);
            }
    
            const orderNo = results[0].ORDER_NO;
            const updateOrderAmountQuery = `
                UPDATE TBL_ORDER 
                SET ORDER_AMOUNT = (
                    SELECT COALESCE(SUM(PRICE), 0)
                    FROM TBL_ORDER_ITEMS 
                    WHERE ORDER_NO = ? AND ORDER_STATUS = 1
                ) + CASE WHEN (
                    SELECT COALESCE(SUM(PRICE), 0) FROM TBL_ORDER_ITEMS WHERE ORDER_NO = ? AND ORDER_STATUS = 1
                ) < 20000 THEN 2500 ELSE 0 END
                WHERE ORDER_NO = ?
            `;
    
            const params = [orderNo, orderNo, orderNo];
            DB.query(updateOrderAmountQuery, params, function (error, result) {
                if (error) {
                    console.error("[updateOrderTotalAmount - updateOrderAmountQuery] SQL Error:", error);
                    return callback(error, null);
                }
                callback(null, result);
            });
        });
    },
    

    cancelOrder: function (memberId, orderNo, callback) {
        // 1. 주문 상태를 취소(0)로 업데이트하는 쿼리 (TBL_ORDER_ITEMS에서)
        const updateOrderStatusQuery = `
            UPDATE TBL_ORDER_ITEMS
            SET ORDER_STATUS = 0
            WHERE ORDER_NO = ? AND EXISTS (
                SELECT 1 FROM TBL_ORDER 
                WHERE ORDER_NO = TBL_ORDER_ITEMS.ORDER_NO 
                AND M_NO = ?
            ) AND ORDER_STATUS = 1
        `;
        const params = [orderNo, memberId];
    
        DB.query(updateOrderStatusQuery, params, function (error, result) {
            if (error) {
                console.error("[cancelOrder] SQL Error:", error);
                return callback(error, null);
            }
    
            if (result.affectedRows === 0) {
                return callback(new Error("주문을 취소할 수 없습니다."), null);
            }
    
            // 2. 주문 항목의 수량을 가져와서 재고를 업데이트하는 쿼리 실행
            const getOrderItemsQuery = `
                SELECT B_NO, QUANTITY 
                FROM TBL_ORDER_ITEMS
                WHERE ORDER_NO = ? AND ORDER_STATUS = 0
            `;
    
            DB.query(getOrderItemsQuery, [orderNo], function (error, items) {
                if (error) {
                    console.error("[getOrderItemsQuery] SQL Error:", error);
                    return callback(error, null);
                }
    
                // 각 상품에 대해 재고를 증가시키는 작업
                items.forEach(item => {
                    const updateInventoryQuery = `
                        UPDATE TBL_BREAD
                        SET B_INVENTORY = B_INVENTORY + ?
                        WHERE B_NO = ?
                    `;
                    const updateInventoryParams = [item.QUANTITY, item.B_NO];
    
                    DB.query(updateInventoryQuery, updateInventoryParams, function (error) {
                        if (error) {
                            console.error("[updateInventoryQuery] SQL Error:", error);
                        }
                    });
                });
    
                callback(null, result);
            });
        });
    },

    cancelOrderItem: function (memberId, orderItemNo, callback) {
        const getOrderItemDetailsQuery = `
            SELECT oi.QUANTITY, b.B_POINT, oi.B_NO
            FROM TBL_ORDER_ITEMS oi
            JOIN TBL_BREAD b ON oi.B_NO = b.B_NO
            WHERE oi.ORDER_ITEM_NO = ? AND oi.ORDER_STATUS = 1
        `;

        DB.query(getOrderItemDetailsQuery, [orderItemNo], function (error, results) {
            if (error) {
                console.error("[cancelOrderItem - getOrderItemDetailsQuery] SQL Error:", error);
                return callback(error, null);
            }
    
            if (results.length === 0) {
                return callback(new Error("주문을 취소할 수 없습니다."), null);
            }
    
            const { QUANTITY: quantity, B_POINT: bPoint, B_NO: bNo } = results[0];
            const pointsToDeduct = bPoint * quantity;

            // Cancel the order item
            const updateOrderStatusQuery = `
                UPDATE TBL_ORDER_ITEMS
                SET ORDER_STATUS = 0
                WHERE ORDER_ITEM_NO = ? AND EXISTS (
                    SELECT 1 FROM TBL_ORDER 
                    WHERE ORDER_NO = TBL_ORDER_ITEMS.ORDER_NO 
                    AND M_NO = ?
                )
            `;
            const params = [orderItemNo, memberId];
    
            DB.query(updateOrderStatusQuery, params, function (error, result) {
                if (error) {
                    console.error("[cancelOrderItem - updateOrderStatusQuery] SQL Error:", error);
                    return callback(error, null);
                }
    
                // Update inventory for the canceled item
                const updateInventoryQuery = `
                    UPDATE TBL_BREAD
                    SET B_INVENTORY = B_INVENTORY + ?
                    WHERE B_NO = ?
                `;
                DB.query(updateInventoryQuery, [quantity, bNo], function (error) {
                    if (error) {
                        console.error("[updateInventoryQuery] SQL Error:", error);
                        return callback(error, null);
                    }

                    // Deduct the points for the canceled item
                    const deductPointsQuery = `
                        UPDATE TBL_MEMBER
                        SET M_POINT = M_POINT - ?
                        WHERE M_NO = ?
                    `;
                    DB.query(deductPointsQuery, [pointsToDeduct, memberId], function (error) {
                        if (error) {
                            console.error("[deductPointsQuery] SQL Error:", error);
                            return callback(error, null);
                        }

                        callback(null, result);
                    });
                });
            });
        });
    },
    

    getRecentlyViewedItems: function (memberId, callback) {
        const query = `
            SELECT b.B_NO, b.B_NAME, b.B_PRICE, b.B_IMG_NAME1
            FROM TBL_RECENTLY_VIEWED rv
            JOIN TBL_BREAD b ON rv.B_NO = b.B_NO
            WHERE rv.M_NO = ?
            ORDER BY rv.RV_DATE DESC
            LIMIT 10
        `;
        DB.query(query, [memberId], callback);
    },

    addRecentlyViewed: (memberId, breadId, callback) => {
        const checkLimitQuery = `
            SELECT COUNT(*) AS count FROM TBL_RECENTLY_VIEWED WHERE M_NO = ?
        `;
        
        DB.query(checkLimitQuery, [memberId], (error, results) => {
            if (error) {
                console.error("[checkLimitQuery] SQL Error:", error);
                return callback(error, null);
            }
    
            const count = results[0].count;
            if (count >= 10) {
                const deleteOldestQuery = `
                    DELETE FROM TBL_RECENTLY_VIEWED 
                    WHERE M_NO = ? 
                    ORDER BY RV_DATE ASC LIMIT 1
                `;
                DB.query(deleteOldestQuery, [memberId], (deleteError) => {
                    if (deleteError) {
                        console.error("[deleteOldestQuery] SQL Error:", deleteError);
                        return callback(deleteError, null);
                    }
                    // 이후에 새로 추가
                    insertRecentlyViewed(memberId, breadId, callback);
                });
            } else {
                // 바로 새로 추가
                insertRecentlyViewed(memberId, breadId, callback);
            }
        });
    },

    addToMyWishlist: function (memberId, breadId, callback) {
        const query = `
            INSERT INTO TBL_MY_WISHLIST (M_NO, B_NO, M_W_DATE) 
            VALUES (?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE M_W_DATE = NOW()
        `;
        const params = [memberId, breadId];
        DB.query(query, params, function (error, result) {
            callback(error, result);
        });
    },

    getMyWishlist: function (memberId, callback) {
        const query = `
            SELECT b.B_NO, b.B_NAME, b.B_PRICE, b.B_IMG_NAME1 
            FROM TBL_MY_WISHLIST w 
            JOIN TBL_BREAD b ON w.B_NO = b.B_NO 
            WHERE w.M_NO = ?
            ORDER BY w.M_W_DATE DESC
        `;
        DB.query(query, [memberId], callback);
    },

    removeFromMyWishlist: function (memberId, breadId, callback) {
        const query = `
            DELETE FROM TBL_MY_WISHLIST
            WHERE M_NO = ? AND B_NO = ?
        `;
        DB.query(query, [memberId, breadId], function (error, result) {
            if (error) {
                console.error("[removeFromMyWishlist] SQL Error:", error);
                return callback(error, null);
            }
            callback(null, result);
        });
    },

    getMemberPoint: function (memberId, callback) {
        const query = `SELECT M_POINT FROM TBL_MEMBER WHERE M_NO = ?`;
        DB.query(query, [memberId], function (error, results) {
            if (error) {
                console.error("[getMemberPoint] SQL Error:", error);
                return callback(error, null);
            }
            const m_point = results[0]?.M_POINT || 0;
            callback(null, m_point);
        });
    },
};

function insertRecentlyViewed(memberId, breadId, callback) {
    const query = `
        INSERT INTO TBL_RECENTLY_VIEWED (M_NO, B_NO, RV_DATE)
        VALUES (?, ?, NOW())
        ON DUPLICATE KEY UPDATE RV_DATE = NOW()
    `;
    DB.query(query, [memberId, breadId], (error, result) => {
        if (error) {
            console.error("[addRecentlyViewed] SQL Error:", error);
            return callback(error, null);
        }
        callback(null, result);
    });
}

module.exports = infoDao;
