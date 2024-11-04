const infoService = require('./infoService');

const infoController = {
    showShoppingPage: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }

        const memberId = req.user.M_NO;

        infoService.getShoppingData(memberId, function (error, wishlist) {
            if (error) {
                console.error("[showShoppingPage] Error:", error);
                return res.status(500).send("Internal Server Error");
            }

            res.render("info/shopping", { wishlist, loginedMember: req.user });
        });
    },
    

    addToWishlist: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }
    
        const breadId = req.body.breadId;
        const quantity = req.body.quantity;
        const memberId = req.user.M_NO;
    
        infoService.addToWishlist(memberId, breadId, quantity, function (error, result) {
            if (error) {
                console.error("[addToWishlist] Error:", error);
                return res.status(500).json({ success: false, message: "Failed to add to wishlist" });
            }
            res.json({ success: true });
        });
    },    

    removeWishlist: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }

        const breadId = req.params.breadId;
        const memberId = req.user.M_NO;

        infoService.removeWishlist(memberId, breadId, function (error, result) {
            if (error) {
                console.error("[removeWishlist] Error:", error);
                return res.status(500).json({ success: false, message: "Failed to remove from wishlist" });
            }
            res.json({ success: true });
        });
    },

    addToCart: function (req, res) {
        console.log("addToCart 호출됨"); // 요청 확인 로그
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }
    
        const breadId = req.body.breadId;
        const memberId = req.user.M_NO;
    
        infoService.addToCart(memberId, breadId, function (error, result) {
            if (error) {
                console.error("[addToCart] Error:", error);
                return res.status(500).json({ success: false, message: "장바구니 추가 실패" });
            }
            console.log("장바구니에 항목 추가 성공"); // 성공 확인 로그
            res.json({ success: true });
        });
    }
    
};

module.exports = infoController;
