const infoDao = require('./infoDao');
const DB = require('../db/db');

const infoService = {
    addToWishlist: function (memberId, breadId, quantity, callback) {
        infoDao.addToWishlist(memberId, breadId, quantity, callback);
    },

    getShoppingData: function (memberId, callback) {
        infoDao.getWishlist(memberId, callback);
    },

    removeWishlist: function (memberId, breadId, callback) {
        const query = `DELETE FROM TBL_WISHLIST WHERE M_NO = ? AND B_NO = ?`;
        const params = [memberId, breadId];

        DB.query(query, params, function (error, result) {
            callback(error, result);
        });
    },

    addToCart: function (memberId, breadId, callback) {
        infoDao.addToCart(memberId, breadId, callback);
    },

    updateQuantity: function (memberId, itemNo, quantity, callback) {
        infoDao.updateQuantity(memberId, itemNo, quantity, callback);
    },

    getSelectedItemsByWLNo: function (memberId, selectedItems, callback) {
        infoDao.getSelectedItemsByWLNo(memberId, selectedItems, callback);
    },

    getProductById: function (breadId, callback) {
        infoDao.getProductById(breadId, callback);
    },

    getOrderInquiry: function (memberId, callback) {
        infoDao.getOrderInquiry(memberId, callback);
    },

    updateOrderItemQuantity: function (memberId, orderItemNo, quantity, callback) {
        infoDao.updateOrderItemQuantity(memberId, orderItemNo, quantity, function (error, result) {
            if (error) {
                return callback(error, null);
            }

            // 주문 항목 업데이트 성공 후, 전체 주문 금액 업데이트
            infoDao.updateOrderTotalAmount(orderItemNo, function (updateError, updateResult) {
                if (updateError) {
                    return callback(updateError, null);
                }
                callback(null, updateResult);
            });
        });
    },

    cancelOrder: function (memberId, orderNo, callback) {
        infoDao.cancelOrder(memberId, orderNo, callback);
    },

    cancelOrderItem: function (memberId, orderItemNo, callback) {
        infoDao.cancelOrderItem(memberId, orderItemNo, callback);
    },
    getRecentlyViewedItems: function (memberId, callback) {
        infoDao.getRecentlyViewedItems(memberId, callback);
    },

    addRecentlyViewed: (memberId, breadId, callback) => {
        infoDao.addRecentlyViewed(memberId, breadId, callback);
    },
    addToMyWishlist: function (memberId, breadId, callback) {
        infoDao.addToMyWishlist(memberId, breadId, callback);
    },

    getMyWishlist: function (memberId, callback) {
        infoDao.getMyWishlist(memberId, callback);
    },

    removeFromMyWishlist: function (memberId, breadId, callback) {
        infoDao.removeFromMyWishlist(memberId, breadId, callback);
    },
    getMemberPoint: function (memberId, callback) {
        infoDao.getMemberPoint(memberId, callback);
    },
    
};

module.exports = infoService;
