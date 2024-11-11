function addToMyWishlist(breadId) {
    fetch('/info/add-to-mywishlist', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ breadId: breadId })
    })
    .then(response => {
        if (response.status === 401) {
            alert("로그인이 필요합니다.");
            window.location.href = '/member/login';
        } else {
            return response.json();
        }
    })
    .then(data => {
        if (data && data.success) {
            // 제품이 성공적으로 추가된 후 My Wishlist 페이지로 이동
            alert("제품이 추가되었습니다.")
        } else {
        }
    })
    .catch(error => console.error('Error:', error));
}
document.addEventListener("DOMContentLoaded", function() {
    function removeFromMyWishlist(breadId) {
        if (confirm("정말로 삭제하시겠습니까?")) {
            fetch(`/info/remove-from-mywishlist/${breadId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert("제품이 삭제되었습니다.");
                    location.reload(); // 페이지를 새로고침하여 최신 목록을 표시
                } else {
                    alert("제품을 삭제하는 데 실패했습니다.");
                }
            })
            .catch(error => console.error('Error:', error));
        }
    }

    // 전역으로 함수를 노출시켜 다른 스크립트에서도 접근할 수 있도록 설정
    window.removeFromMyWishlist = removeFromMyWishlist;
});

function addToWishlist(breadId) {
    fetch('/info/add-to-wishlist', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ breadId: breadId })
    })
    .then(response => {
        if (response.status === 401) {
            alert("로그인이 필요합니다.");
            window.location.href = '/member/login';
        } else {
            return response.json();
        }
    })
    .then(data => {
        if (data && data.success) {
            alert("장바구니에 제품이 등록되었습니다.");
        }
    })
    .catch(error => console.error('Error:', error));
}

function addToOrder(breadId) {
    const quantity = 1; // 수량을 항상 1로 설정

    // 선택한 상품과 수량을 쿼리 파라미터로 추가하여 바로 이동
    window.location.href = `/info/order-now?breadId=${breadId}&quantity=${quantity}`;
}
