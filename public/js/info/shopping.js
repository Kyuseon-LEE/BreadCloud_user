function changeQuantity(amount, itemNo) {
    const quantityInput = document.getElementById(`quantity_${itemNo}`);
    const basePriceElement = document.querySelector(`.base_price[data-index="${itemNo}"]`);
    const maxQuantityElement = document.querySelector(`.max_quantity[data-index="${itemNo}"]`);
    
    if (!quantityInput || !basePriceElement || !maxQuantityElement) {
        console.error("필요한 요소를 찾을 수 없습니다. itemNo:", itemNo);
        return;
    }
    
    const basePrice = parseFloat(basePriceElement.value);
    const maxQuantity = parseInt(maxQuantityElement.value, 10);

    let quantity = parseInt(quantityInput.value) + amount;
    if (quantity < 1) quantity = 1;
    if (quantity > maxQuantity) {
        alert(`최대 구매 수량은 ${maxQuantity}개입니다.`);
        return;
    }

    quantityInput.value = quantity;

    const totalPriceElement = document.getElementById(`total_price_${itemNo}`);
    const itemTotalPrice = basePrice * quantity;
    totalPriceElement.textContent = itemTotalPrice.toLocaleString('ko-KR');

    updateTotalAmount();

    // DB에 업데이트
    updateQuantityInDB(itemNo, quantity);
}
function updateQuantityInDB(itemNo, quantity) {
    fetch(`/info/update-quantity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemNo, quantity })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log("수량이 성공적으로 업데이트되었습니다.");
        } else {
            console.error("수량 업데이트에 실패했습니다.");
        }
    })
    .catch(error => console.error('Error:', error));
}

document.addEventListener('DOMContentLoaded', function() {
    // 초기 총 상품금액 설정
    updateTotalAmount();

    // 체크박스 변경 시마다 총 금액을 업데이트
    document.querySelectorAll('.select_item').forEach(checkbox => {
        checkbox.addEventListener('change', updateTotalAmount);
    });

    // 선택 상품 주문 버튼 클릭 이벤트
    document.getElementById('orderSelectedButton').addEventListener('click', function() {
        const selectedItems = Array.from(document.querySelectorAll('.select_item:checked'))
            .map(checkbox => checkbox.getAttribute('data-index'));

        if (selectedItems.length === 0) {
            alert("선택된 상품이 없습니다.");
            return;
        }

        fetch('/info/order-selected', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: selectedItems })
        }).then(response => {
            if (response.ok) {
                window.location.href = '/info/order';
            } else {
                alert("오류가 발생했습니다.");
            }
        });
    });
});


function updateTotalAmount() {
    let totalAmount = 0;
    const checkboxes = document.querySelectorAll('.select_item');
    let hasCheckedItem = false;

    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            hasCheckedItem = true;
            const index = checkbox.getAttribute('data-index');
            const priceElement = document.getElementById(`total_price_${index}`);

            if (priceElement) {
                const itemTotal = parseInt(priceElement.textContent.replace(/[^0-9]/g, ''), 10);
                if (!isNaN(itemTotal)) {
                    totalAmount += itemTotal;
                } else {
                    console.error(`가격 변환에 실패했습니다. total_price_${index}의 값: "${priceElement.textContent}"`);
                }
            } else {
                console.error(`가격 요소를 찾을 수 없습니다. ID: total_price_${index}`);
            }
        }
    });


    // 체크된 상품이 없으면 전체 금액을 계산
    if (!hasCheckedItem) {
        totalAmount = Array.from(document.querySelectorAll('.total_price')).reduce((sum, priceElement) => {
            const itemTotal = parseInt(priceElement.textContent.replace(/[^0-9]/g, ''), 10);
            return !isNaN(itemTotal) ? sum + itemTotal : sum;
        }, 0);
        console.log(`체크된 항목이 없어 전체 금액을 표시합니다: ${totalAmount}원`);
    }

    // 총 상품금액 표시 업데이트
    const totalAmountElement = document.getElementById('total_amount');
    if (totalAmountElement) {
        totalAmountElement.textContent = totalAmount.toLocaleString('ko-KR') + '원';
    } else {
        console.error("총 상품 금액 요소를 찾을 수 없습니다.");
    }

    // 배송비와 최종 결제 금액 계산
    const deliveryAmountElement = document.getElementById('delivery_amount');
    const deliveryFee = totalAmount < 20000 && totalAmount > 0 ? 2500 : 0;
    if (deliveryAmountElement) {
        deliveryAmountElement.textContent = deliveryFee.toLocaleString('ko-KR') + '원';
    } else {
        console.error("배송비 요소를 찾을 수 없습니다.");
    }

    const finalAmount = totalAmount + deliveryFee;
    const finalAmountElement = document.getElementById('final_amount');
    if (finalAmountElement) {
        finalAmountElement.textContent = finalAmount.toLocaleString('ko-KR') + '원';
    } else {
        console.error("최종 결제 금액 요소를 찾을 수 없습니다.");
    }
}

function removeItem(breadId, index) {
    fetch(`/info/remove_wishrist/${breadId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // 항목을 DOM에서 제거
            const itemToRemove = document.querySelector(`.info_wrap[data-index="${index}"]`);
            if (itemToRemove) {
                itemToRemove.remove();
            }
            
            // 상품 개수와 총 가격 업데이트
            updateCartCount();
            updateTotalAmount();
        } else {
            alert("장바구니에서 항목을 삭제하는 데 실패했습니다.");
        }
    })
    .catch(error => console.error('Error:', error));
}

function updateCartCount() {
    const cartItems = document.querySelectorAll('.info_wrap');
    const cartCountElement = document.querySelector('.product');
    cartCountElement.textContent = `상품(${cartItems.length})`;
}
