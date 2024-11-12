// 페이지 로드 시 기본 데이터 불러오기
$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1;
    const sortOption = $('#sortFilter').val(); // 기본 정렬 기준 (신상품순)

    axios_cake_list(pageNum, sortOption);
});

// 케이크 리스트 불러오기 함수
function axios_cake_list(pageNum, sortOption) {
    axios.get(`/category/cake_list?pageNum=${pageNum}&sort=${sortOption}`)
        .then(response => {
            console.log('통신성공!');
            const cakelist = response.data.list;
            const pageMaker = response.data.pageMaker;

            let list = '';
            cakelist.forEach(cake => {
                // 품절 및 판매준비중 처리
                let outOfStockClass = cake.BS_NO === 2 ? 'out-of-stock' : (cake.BS_NO === 4 ? 'preparing' : '');
                let outOfStockBox = '';
                let boxStyle = '';

                if (cake.BS_NO === 2) {
                    outOfStockBox = '<div class="out-of-stock-box">품절상품</div>';
                    boxStyle = 'display: none;'; // 품절 시 .box 숨기기
                } else if (cake.BS_NO === 4) {
                    outOfStockBox = '<div class="out-of-stock-box">판매준비중</div>';
                    boxStyle = 'display: none;'; // 판매준비중 시 .box 숨기기
                }

                list += `
                    <div class="best_bread_item">
                        <a href="/product/?no=${cake.B_NO}" onclick="saveToRecentlyViewed(${cake.B_NO}, '${cake.B_NAME}', '${cake.B_IMG_NAME1}', ${cake.B_PRICE})">
                            <div class="image-container ${outOfStockClass}">
                                <img src="${cake.B_IMG_NAME1}" alt="${cake.B_NAME}">
                                ${outOfStockBox} <!-- 품절 및 판매준비중 상품에만 표시 -->
                            </div>
                        </a>
                        <input type="hidden" name="b_no" value="${cake.B_NO}">
                        
                        <div class="box" style="${boxStyle}">
                            <p><a href="#none" onclick="addToMyWishlist(${cake.B_NO})">WISH</a></p>
                            <p><a href="#none" onclick="addToCart(${cake.B_NO})">ADD</a></p> 
                        </div>

                        <a href="/product/?no=${cake.B_NO}">
                            <p class="name">${cake.B_NAME}</p>
                        </a>

                        <p class="price">${Number(cake.B_PRICE).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}</p>
                        <p class="score">평점 ${cake.B_RANK}</p>
                        <p class="score">리뷰 ${cake.review_count}</p>
                    </div>
                `;
            });

            $('.best_bread_item_wrap').html(list); // 케이크 목록 출력

            // 케이크 수에 따라 클래스 추가
            if (cakelist.length < 4) {
                $('.best_bread_item_wrap').addClass('left-align'); // 왼쪽 정렬 클래스 추가
            } else {
                $('.best_bread_item_wrap').removeClass('left-align'); // 기본 정렬로 복구
            }

            renderCakePaginationButtons(pageMaker, sortOption); // 필터 옵션을 함께 전달
        })
        .catch(error => {
            console.log("[axios_cake_list] 통신에러!", error);
        });
}

// 페이지네이션 버튼 렌더링 함수
function renderCakePaginationButtons(pageMaker, sortOption) {
    let pagination = '';

    // 이전 페이지 버튼
    if (pageMaker.prev) {
        pagination += `<button onclick="axios_cake_list(${pageMaker.startPage - 1}, '${sortOption}')">이전</button>`;
    }

    // 페이지 번호 버튼
    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_cake_list(${i}, '${sortOption}')" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    // 다음 페이지 버튼
    if (pageMaker.next) {
        pagination += `<button onclick="axios_cake_list(${pageMaker.endPage + 1}, '${sortOption}')">다음</button>`;
    }

    $('#pagination_wrap').html(pagination);
}

// 필터가 변경될 때 호출되는 함수
function applyFilter() {
    const pageNum = 1; // 필터 변경 시 첫 페이지부터 시작
    const sortOption = $('#sortFilter').val();
    axios_cake_list(pageNum, sortOption); // 필터 적용
}

function addToCart(cakeId) {
    fetch('/info/add-to-cart', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ breadId: cakeId })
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
