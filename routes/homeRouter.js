const router = require("express").Router();
const homeService = require('../lib/home/homeService');

router.get("/", (req, res) => {
   homeService.home(req, res);
});
router.get("/product", (req, res) => {
   homeService.product(req, res);
});


module.exports = router;