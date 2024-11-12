const express = require("express");
const router = express.Router();
const infoController = require('../lib/info/infoController');

router.get("/shopping", infoController.showShoppingPage);
router.post("/add-to-wishlist", infoController.addToWishlist);
router.post("/add-to-cart", infoController.addToCart);
router.delete("/remove_wishrist/:breadId", infoController.removeWishlist)
router.get("/order", infoController.orderPage);
router.post("/update-quantity", infoController.updateQuantity);
router.get("/order-selected", infoController.orderSelectedPage);
router.get("/order-now", infoController.orderNow);
router.get("/order-inquiry", infoController.orderInquiry)
router.post("/update-order-item-quantity", infoController.updateOrderItemQuantity);
router.post("/cancel-order", infoController.cancelOrder);
router.post("/cancel-order-item", infoController.cancelOrderItem);
router.get("/recent_page", infoController.recentPage);
router.post("/add-recently-viewed", infoController.addRecentlyViewed);
router.post("/add-to-mywishlist", infoController.addToMyWishlist);
router.get("/mywishlist", infoController.getMyWishlistPage);
router.delete("/remove-from-mywishlist/:breadId", infoController.removeFromMyWishlist);



module.exports = router;
