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
        console.log("Executing query:", query);
        console.log("With params:", params);
    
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
                o.ORDER_STATUS, oi.ORDER_ITEM_NO, oi.B_NO, oi.QUANTITY, oi.PRICE,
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
    }
    
    
};

module.exports = infoDao;
