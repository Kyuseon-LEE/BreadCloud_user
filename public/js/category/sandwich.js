$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1;
    const sortOption = $('#sortFilter').val();

    axios_sandwich_list(pageNum, sortOption);
});

function applyFilter() {
    const pageNum = 1; // 필터 변경 시 첫 페이지부터 시작
    const sortOption = $('#sortFilter').val();
    axios_sandwich_list(pageNum, sortOption);
}

function axios_sandwich_list(pageNum, sortOption) {
    axios.get(`/category/sandwich_list?pageNum=${pageNum}&sort=${sortOption}`)
        .then(response => {
            const sandwichList = response.data.list;
            const pageMaker = response.data.pageMaker;

            let list = '';
            sandwichList.forEach(sandwich => {
                list += `
                    <div class="best_bread_item">
                        <a href="/product/?no=${sandwich.B_NO}">
                            <img src="${sandwich.B_IMG_NAME1}">
                        </a>
                        <div class="box">
                            <p><a href="#none">WISH</a></p>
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

            renderSandwichPaginationButtons(pageMaker);
        })
        .catch(error => console.error("[axios_sandwich_list] Error:", error));
}

function renderSandwichPaginationButtons(pageMaker) {
    let pagination = '';

    if (pageMaker.prev) {
        pagination += `<button onclick="axios_sandwich_list(${pageMaker.startPage - 1}, $('#sortFilter').val())">이전</button>`;
    }

    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_sandwich_list(${i}, $('#sortFilter').val())" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    if (pageMaker.next) {
        pagination += `<button onclick="axios_sandwich_list(${pageMaker.endPage + 1}, $('#sortFilter').val())">다음</button>`;
    }

    $('#pagination_wrap').html(pagination);
}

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