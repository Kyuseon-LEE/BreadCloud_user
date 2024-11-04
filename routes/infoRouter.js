const express = require("express");
const router = express.Router();
const infoController = require('../lib/info/infoController');

router.get("/shopping", infoController.showShoppingPage);
router.post("/add-to-wishlist", infoController.addToWishlist);
router.post("/add-to-cart", infoController.addToCart);
router.delete("/remove_wishrist/:breadId", infoController.removeWishlist)

module.exports = router;
