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

            res.render("info/shopping", { wishlist: Array.isArray(wishlist) ? wishlist : [], loginedMember: req.user });
        });
    },
    // 장바구니 담기(홈, 카테고리)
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
    // 장바구니 삭제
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
    // 장바구니 담기(상품 디테일 페이지)
    addToCart: function (req, res) {
        console.log("addToCart 호출됨");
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
            console.log("장바구니에 항목 추가 성공");
            res.json({ success: true });
        });
    },

    // 전체 주문 페이지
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
    
            infoService.getMemberPoint(memberId, function (pointError, m_point) {
                if (pointError) {
                    console.error("[orderPage] Member Point Error:", pointError);
                    return res.status(500).send("Internal Server Error");
                }
    
                res.render("info/order", { wishlist, loginedMember: req.user, m_point });
            });
        });
    },

    // 선택 상품 주문 페이지
    orderSelectedPage: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }
    
        const memberId = req.user.M_NO;
        let selectedItems = req.query.selectedItems;
    
        // 단일 값일 경우 배열로 변환
        if (!Array.isArray(selectedItems)) {
            selectedItems = [selectedItems];
        }
    
        // 선택된 아이템 목록과 적립금 정보 가져오기
        infoService.getSelectedItemsByWLNo(memberId, selectedItems, function (error, wishlist) {
            if (error) {
                console.error("[orderSelectedPage] Error in fetching selected items:", error);
                return res.status(500).send("Internal Server Error");
            }
    
            // m_point 정보 추가 조회
            infoService.getMemberPoint(memberId, function (pointError, m_point) {
                if (pointError) {
                    console.error("[orderSelectedPage] Error in fetching member point:", pointError);
                    return res.status(500).send("Internal Server Error");
                }
    
                // 선택 상품 목록(wishlist)과 m_point를 함께 렌더링에 전달
                res.render("info/order", { wishlist, loginedMember: req.user, m_point });
            });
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

    orderNow: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }
    
        const breadId = req.query.breadId;
        const quantity = req.query.quantity;
        const memberId = req.user.M_NO;
    
        // 상품 정보 가져오기
        infoService.getProductById(breadId, function (error, product) {
            if (error || !product) {
                console.error("[orderNow] Error fetching product:", error || "Product not found");
                return res.status(500).send("Internal Server Error");
            }
    
            // 적립금 정보 가져오기
            infoService.getMemberPoint(memberId, function (pointError, m_point) {
                if (pointError) {
                    console.error("[orderNow] Error in fetching member point:", pointError);
                    return res.status(500).send("Internal Server Error");
                }
    
                // 서버에서 가져온 상품 데이터에 수량을 추가하여 전달
                const wishlist = [{ ...product, WL_QUANTITY: quantity }];
    
                // 확인용 로그
                console.log("Rendering order page with wishlist:", wishlist);
    
                // 선택된 상품 목록(wishlist)과 m_point를 함께 렌더링에 전달
                res.render("info/order", { wishlist, loginedMember: req.user, m_point });
            });
        });
    },
    
    orderInquiry: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }
    
        const memberId = req.user.M_NO;
        const currentPage = parseInt(req.query.page) || 1;
        const itemsPerPage = 5;
    
        infoService.getOrderInquiry(memberId, function (error, orders) {
            if (error) {
                console.error("[orderInquiry] Error:", error);
                return res.status(500).send("Internal Server Error");
            }
    
            const totalOrders = Object.keys(orders).length;
            const totalPages = Math.ceil(totalOrders / itemsPerPage);
    
            res.render("info/order_inquiry", {
                loginedMember: req.user,
                orders,
                currentPage,
                totalPages,
                itemsPerPage
            });
        });
    },

    updateOrderItemQuantity: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }
    
        const memberId = req.user.M_NO;
        const { orderItemNo, quantity } = req.body;
    
        if (!orderItemNo || !quantity) {
            return res.status(400).json({ success: false, message: "잘못된 요청입니다." });
        }
    
        // 로그 추가
        console.log("Updating order item quantity: ", { memberId, orderItemNo, quantity });
    
        infoService.updateOrderItemQuantity(memberId, orderItemNo, quantity, function (error, result) {
            if (error) {
                console.error("[updateOrderItemQuantity] Error:", error);
                return res.status(500).json({ success: false, message: "수량 업데이트에 실패했습니다." });
            }
            res.json({ success: true });
        });
    },

    cancelOrder: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }
    
        const memberId = req.user.M_NO;
        const { orderNo } = req.body;
    
        if (!orderNo) {
            return res.status(400).json({ success: false, message: "잘못된 요청입니다." });
        }
    
        infoService.cancelOrder(memberId, orderNo, function (error, result) {
            if (error) {
                console.error("[cancelOrder] Error:", error);
                return res.status(500).json({ success: false, message: "주문 취소에 실패했습니다." });
            }
            res.json({ success: true });
        });
    },

    cancelOrderItem: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }
    
        const memberId = req.user.M_NO;
        const { orderItemNo } = req.body;
    
        if (!orderItemNo) {
            return res.status(400).json({ success: false, message: "잘못된 요청입니다." });
        }
    
        infoService.cancelOrderItem(memberId, orderItemNo, function (error, result) {
            if (error) {
                console.error("[cancelOrderItem] Error:", error);
                return res.status(500).json({ success: false, message: "상품 취소에 실패했습니다." });
            }
            res.json({ success: true });
        });
    },

    recentPage: function (req, res) {
        const isUserLoggedIn = !!req.user;
        const loginedMember = req.user || null;
    
        if (isUserLoggedIn) {
            const memberId = req.user.M_NO;
            infoService.getRecentlyViewedItems(memberId, (error, items) => {
                if (error) {
                    console.error("[recentPage] Error:", error);
                    return res.status(500).send("Internal Server Error");
                }
                res.render("info/recent", { items, loginedMember, isUserLoggedIn });
            });
        } else {
            res.render("info/recent", { items: null, loginedMember, isUserLoggedIn });
        }
    },
    
    
    
    addRecentlyViewed: (req, res) => {
        const { breadId } = req.body;
        const memberId = req.user?.M_NO;
    
        if (!memberId) {
            console.log("로그인되지 않은 상태입니다.");
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }
    
        console.log("DB 저장 요청: memberId =", memberId, "breadId =", breadId);
    
        infoService.addRecentlyViewed(memberId, breadId, (error, result) => {
            if (error) {
                console.error("[addRecentlyViewed] DB 저장 실패:", error);
                return res.status(500).json({ success: false, message: "DB 저장 실패" });
            }
            console.log("DB 저장 성공:", result);
            res.json({ success: true });
        });
    },

    addToMyWishlist: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }

        const breadId = req.body.breadId;
        const memberId = req.user.M_NO;

        infoService.addToMyWishlist(memberId, breadId, (error, result) => {
            if (error) {
                console.error("[addToMyWishlist] Error:", error);
                return res.status(500).json({ success: false, message: "Failed to add to My Wishlist" });
            }
            res.json({ success: true });
        });
    },

    getMyWishlistPage: function (req, res) {
        if (!req.user) {
            return res.redirect('/member/login');
        }

        const memberId = req.user.M_NO;
        infoService.getMyWishlist(memberId, (error, wishlist) => {
            if (error) {
                console.error("[getMyWishlist] Error:", error);
                return res.status(500).send("Internal Server Error");
            }
            res.render("info/my_wish_list", { wishlist, loginedMember: req.user });
        });
    },

    removeFromMyWishlist: function (req, res) {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "로그인이 필요합니다." });
        }

        const breadId = req.params.breadId;
        const memberId = req.user.M_NO;

        infoService.removeFromMyWishlist(memberId, breadId, (error, result) => {
            if (error) {
                console.error("[removeFromMyWishlist] Error:", error);
                return res.status(500).json({ success: false, message: "Failed to remove from My Wishlist" });
            }
            res.json({ success: true });
        });
    }
    
    
    
};

module.exports = infoController;