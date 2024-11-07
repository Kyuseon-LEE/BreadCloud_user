const infoDao = require('./infoDao');
const DB = require('../db/db');

const infoService = {
    addToWishlist: function (memberId, breadId, quantity, callback) {
        infoDao.addToWishlist(memberId, breadId, quantity, callback); // quantity 추가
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
    }
    
};

module.exports = infoService;
