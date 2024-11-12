// 페이지 로드 시 기본 데이터 불러오기
$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1;
    const sortOption = $('#sortFilter').val();

    axios_sandwich_list(pageNum, sortOption);
});

// 필터가 변경될 때 호출되는 함수
function applyFilter() {
    const pageNum = 1; // 필터 변경 시 첫 페이지부터 시작
    const sortOption = $('#sortFilter').val();
    axios_sandwich_list(pageNum, sortOption);
}

// 샌드위치 리스트 불러오기 함수
function axios_sandwich_list(pageNum, sortOption) {
    axios.get(`/category/sandwich_list?pageNum=${pageNum}&sort=${sortOption}`)
        .then(response => {
            const sandwichList = response.data.list;
            const pageMaker = response.data.pageMaker;

            let list = '';
            sandwichList.forEach(sandwich => {
                // 품절상품 및 판매준비중 처리
                let outOfStockClass = sandwich.BS_NO === 2 ? 'out-of-stock' : (sandwich.BS_NO === 4 ? 'preparing' : '');
                let outOfStockBox = '';
                let boxStyle = '';

                if (sandwich.BS_NO === 2) {
                    outOfStockBox = '<div class="out-of-stock-box">품절상품</div>';
                    boxStyle = 'display: none;'; // 품절 시 .box 숨기기
                } else if (sandwich.BS_NO === 4) {
                    outOfStockBox = '<div class="out-of-stock-box">판매준비중</div>';
                    boxStyle = 'display: none;'; // 판매준비중 시 .box 숨기기
                }

                list += `
                    <div class="best_bread_item">
                        <a href="/product/?no=${sandwich.B_NO}" onclick="saveToRecentlyViewed(${sandwich.B_NO}, '${sandwich.B_NAME}', '${sandwich.B_IMG_NAME1}', ${sandwich.B_PRICE})">
                            <div class="image-container ${outOfStockClass}">
                                <img src="${sandwich.B_IMG_NAME1}" alt="${sandwich.B_NAME}">
                                ${outOfStockBox} <!-- 품절 또는 판매준비중 상품에만 표시 -->
                            </div>
                        </a>
                        <input type="hidden" name="b_no" value="${sandwich.B_NO}">
                        
                        <div class="box" style="${boxStyle}">
                            <p><a href="#none" onclick="addToMyWishlist(${sandwich.B_NO})">WISH</a></p>
                            <p><a href="#none" onclick="addToCart(${sandwich.B_NO})">ADD</a></p> 
                        </div>

                        <a href="/product/?no=${sandwich.B_NO}">
                            <p class="name">${sandwich.B_NAME}</p>
                        </a>

                        <p class="price">${Number(sandwich.B_PRICE).toLocaleString('ko-KR')}</p>
                        <p class="score">평점 ${sandwich.B_RANK}</p>
                        <p class="score">리뷰 ${sandwich.review_count}</p>
                    </div>
                `;
            });

            $('.best_bread_item_wrap').html(list); // 샌드위치 목록 출력

            // 샌드위치 수에 따라 클래스 추가
            if (sandwichList.length < 4) {
                $('.best_bread_item_wrap').addClass('left-align'); // 왼쪽 정렬 클래스 추가
            } else {
                $('.best_bread_item_wrap').removeClass('left-align'); // 기본 정렬로 복구
            }

            renderSandwichPaginationButtons(pageMaker, sortOption);
        })
        .catch(error => console.error("[axios_sandwich_list] Error:", error));
}


// 페이지네이션 버튼 렌더링 함수
function renderSandwichPaginationButtons(pageMaker, sortOption) {
    let pagination = '';

    if (pageMaker.prev) {
        pagination += `<button onclick="axios_sandwich_list(${pageMaker.startPage - 1}, '${sortOption}')">이전</button>`;
    }

    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_sandwich_list(${i}, '${sortOption}')" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    if (pageMaker.next) {
        pagination += `<button onclick="axios_sandwich_list(${pageMaker.endPage + 1}, '${sortOption}')">다음</button>`;
    }

    $('#pagination_wrap').html(pagination);
}

// 장바구니에 추가하는 함수
function addToCart(breadId) {
    fetch('/info/add-to-cart', {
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
