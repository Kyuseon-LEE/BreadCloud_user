const express = require("express");
const router = express.Router();
const infoController = require('../lib/info/infoController');

router.get("/shopping", infoController.showShoppingPage);
router.post("/add-to-wishlist", infoController.addToWishlist);
router.post("/add-to-cart", infoController.addToCart);
router.delete("/remove_wishrist/:breadId", infoController.removeWishlist)
router.get("/order", infoController.orderPage);
router.post("/update-quantity", infoController.updateQuantity);
router.post("/order-selected", infoController.orderSelectedPage);

module.exports = router;
