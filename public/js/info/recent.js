function saveToRecentlyViewed(breadId, name, image, price) {
    // 서버에서 전달받은 로그인 여부
    const isUserLoggedIn = "<%= JSON.stringify(isUserLoggedIn) %>";

    if (isUserLoggedIn) {
        // 로그인 시 DB에 최근 본 상품을 저장
        fetch('/info/add-recently-viewed', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ breadId })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log("DB에 최근 본 상품이 저장되었습니다.");
            } else {
                console.error("DB 저장 실패:", data.message);
                saveToLocalStorage(breadId, name, image, price); // DB 실패 시 로컬 저장
            }
            displayRecentlyViewedItems(); // 목록 갱신
        })
        .catch(error => {
            console.error("서버 요청 실패, DB에 저장되지 않았습니다. 로컬 저장으로 대체합니다.", error);
            saveToLocalStorage(breadId, name, image, price); // 서버 오류 시 로컬 저장
            displayRecentlyViewedItems(); // 목록 갱신
        });
    } else {
        // 비로그인 사용자는 로컬 스토리지에 저장
        saveToLocalStorage(breadId, name, image, price);
        displayRecentlyViewedItems(); // 목록 갱신
    }
}

// 로컬 스토리지에 저장하는 함수
function saveToLocalStorage(breadId, name, image, price) {
    const recentlyViewedKey = "recentlyViewed";
    let recentlyViewed = JSON.parse(localStorage.getItem(recentlyViewedKey)) || [];

    // 동일한 상품이 이미 목록에 있으면 제거
    recentlyViewed = recentlyViewed.filter(item => item.breadId !== breadId);

    // 새 상품을 맨 앞에 추가
    recentlyViewed.unshift({ breadId, name, image, price });

    // 최대 저장 개수 제한 (예: 최근 10개까지만 저장)
    if (recentlyViewed.length > 10) {
        recentlyViewed.pop();
    }

    // 로컬 스토리지에 다시 저장
    localStorage.setItem(recentlyViewedKey, JSON.stringify(recentlyViewed));
}

// 비로그인 시 최근 본 상품 목록을 화면에 표시하는 함수
function displayRecentlyViewedItems() {
    const recentlyViewed = JSON.parse(localStorage.getItem("recentlyViewed")) || [];
    const recentlyViewedContainer = document.getElementById("recentlyViewedItems");

    recentlyViewedContainer.innerHTML = ''; // 기존 목록 초기화

    if (recentlyViewed.length === 0) {
        recentlyViewedContainer.innerHTML = '<p>최근 본 상품이 없습니다.</p>';
        return;
    }

    recentlyViewed.forEach(item => {
        const itemHtml = `
            <div class="recent-item">
                <a href="/product/?no=${item.breadId}" onclick="saveToRecentlyViewed(${item.breadId}, '${item.name}', '${item.image}', ${item.price})">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="content">
                        <p class="name">${item.name}</p>
                        <p class="price">${Number(item.price).toLocaleString('ko-KR')}</p>
                    </div>
                </a>
            </div>
        `;
        recentlyViewedContainer.insertAdjacentHTML("beforeend", itemHtml);
    });
}

// 페이지 로드 시 최근 본 상품 목록을 화면에 표시
document.addEventListener("DOMContentLoaded", displayRecentlyViewedItems);
