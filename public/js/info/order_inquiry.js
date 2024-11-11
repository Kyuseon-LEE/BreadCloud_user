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

// 수량 저장 함수
async function saveQuantity(button) {
    const td = button.closest(".quantity");
    const quantityInput = td.querySelector(".quantity-input");
    const newQuantity = parseInt(quantityInput.value, 10);
    const maxQuantity = 10; // 최대 수량 제한 설정

    // 최대 수량 초과 확인
    if (newQuantity > maxQuantity) {
        alert(`최대 수량은 ${maxQuantity}개입니다.`); // 최대 수량 표시
        quantityInput.value = maxQuantity; // 최대 수량으로 설정
        return;
    }

    const orderTable = button.closest(".order_table");
    const orderItemNo = td.closest(".product-item").dataset.itemNo;

    try {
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

        if (!response.ok) {
            const errorMessage = await response.text();
            console.error("Error:", errorMessage);
            throw new Error("Network response was not ok: " + errorMessage);
        }

        const result = await response.json();
        if (result.success) {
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
            updateTotalPrice(td, quantity);
            updateTotalOrderAmount();
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("서버 오류가 발생했습니다.");
    });
}

// 총 주문 금액 업데이트
function updateTotalOrderAmount() {
    let totalAmount = 0;

    // 각 상품의 총 금액을 합산 (order_status가 1인 항목만 포함)
    document.querySelectorAll('.product-item').forEach(itemRow => {
        const status = parseInt(itemRow.dataset.orderStatus, 10);
        if (status === 1) { // 주문 완료 상태만 합산
            const quantity = parseInt(itemRow.querySelector('.quantity-display').textContent, 10);
            const pricePerItem = parseInt(itemRow.dataset.productPrice, 10);
            totalAmount += quantity * pricePerItem;
        }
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

document.addEventListener('DOMContentLoaded', function () {
    // 주문 취소 버튼 클릭 이벤트 처리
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
