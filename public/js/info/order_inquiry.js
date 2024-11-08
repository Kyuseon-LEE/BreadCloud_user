// 수량 입력창을 토글하고 저장 버튼을 표시하는 함수
function toggleQuantityInput(button) {
    const td = button.parentElement;
    const quantityDisplay = td.querySelector('.quantity-display');
    const quantityInput = td.querySelector('.quantity-input');
    const saveButton = td.querySelector('.quantity_save');

    if (quantityInput.style.display === 'none') {
        quantityInput.style.display = 'inline';
        saveButton.style.display = 'inline';
        quantityDisplay.style.display = 'none';
        button.textContent = '취소';
    } else {
        quantityInput.style.display = 'none';
        saveButton.style.display = 'none';
        quantityDisplay.style.display = 'inline';
        button.textContent = '변경';
    }
}
async function saveQuantity(button) {
    const td = button.closest(".quantity");
    const quantityInput = td.querySelector(".quantity-input");
    const orderTable = button.closest(".order_table");
    const orderItemNo = td.closest(".product-item").dataset.itemNo;
    const newQuantity = parseInt(quantityInput.value, 10);

    try {
        // 서버에 수량 업데이트 요청
        const response = await fetch("/info/update-order-item-quantity", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                orderItemNo,
                quantity: newQuantity,
            }),
        });

        // 응답 확인
        if (!response.ok) {
            const errorMessage = await response.text();
            console.error("Error:", errorMessage);
            throw new Error("Network response was not ok: " + errorMessage);
        }

        const result = await response.json();
        if (result.success) {
            // 수량 변경 성공 시 페이지를 새로고침합니다.
            alert("수량이 성공적으로 업데이트되었습니다.");
            window.location.reload(); // 페이지 새로고침
        } else {
            throw new Error(result.message || "수량 업데이트 실패");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("수량 업데이트 중 오류가 발생했습니다.");
    }
}




// 서버에 수량을 업데이트 요청하고 가격을 반영
function updateOrderItemQuantity(productId, quantity, td) {
    fetch('/update-quantity', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            itemNo: productId,
            quantity: quantity
        })
    })
    .then(response => response.json())
    .then(data => {
        if (!data.success) {
            alert("수량 업데이트에 실패했습니다.");
        } else {
            // 상품 금액과 총 주문 금액 업데이트
            updateTotalPrice(td, quantity);
            updateTotalOrderAmount();
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("서버 오류가 발생했습니다.");
    });
}


function updateTotalOrderAmount() {
    let totalAmount = 0;

    // 각 상품의 총 금액을 합산
    document.querySelectorAll('.product-item').forEach(itemRow => {
        const quantity = parseInt(itemRow.querySelector('.quantity-display').textContent, 10);
        const pricePerItem = parseInt(itemRow.dataset.productPrice, 10);
        totalAmount += quantity * pricePerItem;
    });

    // 배송비 조건 추가: 총 주문 금액이 2만 원 미만인 경우 2,500원 추가
    if (totalAmount < 20000) {
        totalAmount += 2500;
    }

    // 총 주문 금액 업데이트
    const totalOrderAmountElement = document.querySelector('#total_order_amount');
    if (totalOrderAmountElement) {
        totalOrderAmountElement.textContent = `${totalAmount.toLocaleString('ko-KR')}`;
    } else {
        console.warn("총 주문 금액 요소를 찾을 수 없습니다.");
    }
}


// 전체 주문 금액 업데이트
function updateTotalOrderAmount() {
    fetch('/get-total-order-amount')
    .then(response => response.json())
    .then(data => {
        const totalOrderAmountElement = document.querySelector('#total_order_amount');
        if (totalOrderAmountElement) {
            totalOrderAmountElement.textContent = `${data.totalAmount.toLocaleString('ko-KR')}`;
        } else {
            console.warn("총 주문 금액 요소를 찾을 수 없습니다.");
        }
    })
    .catch(error => {
        console.error("Error:", error);
    });
}

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.order_cancle').forEach(button => {
        button.addEventListener('click', async function () {
            const itemRow = button.closest('.product-item');
            const orderItemNo = itemRow.dataset.itemNo;

            if (confirm("해당 상품을 취소하시겠습니까?")) {
                try {
                    const response = await fetch("/info/cancel-order-item", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            orderItemNo
                        }),
                    });

                    if (!response.ok) {
                        throw new Error("Network response was not ok");
                    }

                    const result = await response.json();
                    if (result.success) {
                        alert("해당 상품이 성공적으로 취소되었습니다.");
                        window.location.reload(); // 페이지 새로고침
                    } else {
                        throw new Error(result.message || "상품 취소에 실패했습니다.");
                    }
                } catch (error) {
                    console.error("Error:", error);
                    alert("상품 취소 중 오류가 발생했습니다.");
                }
            }
        });
    });
});





