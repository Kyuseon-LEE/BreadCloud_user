const quantityInput = document.getElementById("quantity");
const totalPriceElement = document.getElementById("total_price");
const h3TotalPriceElement = document.querySelector(".price_info .price");
const basePrice = parseFloat(document.getElementById("base_price").textContent);
const maxQuantity = parseInt(document.getElementById("max_quantity").value, 10);

function changeQuantity(amount) {
    let quantity = parseInt(quantityInput.value) + amount;

    if (quantity < 1) quantity = 1;
    if (quantity > maxQuantity) {
        alert(`최대 구매 수량은 ${maxQuantity}개입니다.`);
        return;
    }

    quantityInput.value = quantity;

    const totalPrice = basePrice * quantity;

    totalPriceElement.textContent = totalPrice.toLocaleString('ko-KR', { maximumFractionDigits: 0 });
    h3TotalPriceElement.textContent = totalPrice.toLocaleString('ko-KR', { maximumFractionDigits: 0 });
}

function changeMainImage(thumbnail) {
    const mainImage = document.getElementById('thum_main');
    
    mainImage.src = thumbnail.src;
}
