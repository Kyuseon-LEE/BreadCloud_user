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

            // wishlist가 배열인지 확인하고 배열이 아닌 경우 빈 배열로 초기화
            res.render("info/shopping", { wishlist: Array.isArray(wishlist) ? wishlist : [], loginedMember: req.user });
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
    },

    orderPage: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }

        const memberId = req.user.M_NO;
        infoService.getShoppingData(memberId, function (error, wishlist) {
            if (error) {
                console.error("[orderPage] Error:", error);
                return res.status(500).send("Internal Server Error");
            }
            res.render("info/order", { wishlist: Array.isArray(wishlist) ? wishlist : [], loginedMember: req.user });
        });
    },

    orderSelectedPage: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }
    
        const memberId = req.user.M_NO;
        const selectedItems = req.body.selectedItems; // 선택된 상품 ID 배열
    
        infoService.getSelectedItems(memberId, selectedItems, function (error, wishlist) {
            if (error) {
                console.error("[orderSelectedPage] Error:", error);
                return res.status(500).send("Internal Server Error");
            }
    
            res.render("info/order", { wishlist, loginedMember: req.user });
        });
    },
    

    updateQuantity: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }

        const memberId = req.user.M_NO;
        const { itemNo, quantity } = req.body;

        infoService.updateQuantity(memberId, itemNo, quantity, function (error, result) {
            if (error) {
                console.error("[updateQuantity] Error:", error);
                return res.status(500).json({ success: false, message: "Failed to update quantity" });
            }
            res.json({ success: true });
        });
    },

    
};

module.exports = infoController;
