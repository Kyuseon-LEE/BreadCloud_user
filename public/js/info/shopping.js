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
    totalPriceElement.textContent = itemTotalPrice.toLocaleString('ko-KR') + '원';

    updateTotalAmount();
}

function updateTotalAmount() {
    let totalAmount = 0;
    const totalPriceElements = document.querySelectorAll('.total_price');
    
    totalPriceElements.forEach(priceElement => {
        const itemTotal = parseInt(priceElement.textContent.replace(/[^0-9]/g, ''), 10);
        totalAmount += itemTotal;
    });

    const totalAmountElement = document.getElementById('total_amount');
    totalAmountElement.textContent = totalAmount.toLocaleString('ko-KR') + '원';

    const deliveryAmountElement = document.getElementById('delivery_amount');
    const deliveryFee = totalAmount < 20000 ? 2500 : 0;
    deliveryAmountElement.textContent = deliveryFee.toLocaleString('ko-KR') + '원';

    const finalAmount = totalAmount + deliveryFee;
    const finalAmountElement = document.getElementById('final_amount');
    finalAmountElement.textContent = finalAmount.toLocaleString('ko-KR') + '원';
}

window.onload = updateTotalAmount;

function removeItem(breadId, index) {
    fetch(`/info/remove_wishrist/${breadId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const itemToRemove = document.querySelector(`.info_wrap[data-index="${index}"]`);
            if (itemToRemove) {
                itemToRemove.remove();
            } else {
                console.error('항목을 찾을 수 없습니다.');
            }
            
            updateTotalAmount();
        } else {
            alert("장바구니에서 항목을 삭제하는 데 실패했습니다.");
        }
    })
    .catch(error => console.error('Error:', error));
}
