$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1; // 기본값을 1로 설정

    axios_sandwich_list(pageNum);
});

//샌드위치 페이지네이션
function axios_sandwich_list(pageNum) {
    axios.get(`/category/sandwich_list?pageNum=${pageNum}`)
        .then(response => {
            console.log('통신성공!');
            const sandwichlist = response.data.list;
            console.log('sandwichlist', sandwichlist);
            const pageMaker = response.data.pageMaker; // pageMaker 변수 추가
            
            let list = '';

            // breadlist의 각 아이템을 렌더링
            sandwichlist.forEach(sandwich => {
                list += `
                    <div class="best_bread_item">
                        <a href="/product/?no=${sandwich.B_NO}">
                            <img src="${sandwich.B_IMG_NAME1}">
                        </a>
                        <input type="hidden" name="b_no" value="${sandwich.B_NO}">
                        <div class="box">
                            <p><a href="#none">WISH</a></p>
                            <p><a href="#none">ADD</a></p>
                        </div>
                        <a href="/product/?no=${sandwich.B_NO}">
                            <p class="name">${sandwich.B_NAME}</p>
                        </a>
                        <p class="price">${Number(sandwich.B_PRICE).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}</p>
                        <p class="score">평점 ${sandwich.B_RANK}</p>
                        <p class="score">리뷰 ${sandwich.review_count}</p>
                    </div>
                `;
            });

            $('.best_bread_item_wrap').html(list);

            sandwichRenderPaginationButtons(pageMaker); // pageMaker 전달
        })
        .catch(error => {
            console.log("[axios_list] 통신에러!", error);
        });
}

function sandwichRenderPaginationButtons(pageMaker) {
    console.log("sandwichRenderPaginationButtons()");
    let pagination = '';

    // 이전 페이지 버튼
    if (pageMaker.prev) {
        pagination += `<button onclick="axios_sandwich_list(${pageMaker.startPage - 1})">이전</button>`;
    }

    // 페이지 번호 버튼
    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_sandwich_list(${i})" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    // 다음 페이지 버튼
    if (pageMaker.next) {
        pagination += `<button onclick="axios_sandwich_list(${pageMaker.endPage + 1})">다음</button>`;
    }

    $('#pagination_wrap').html(pagination); // 버튼을 페이지네이션 컨테이너에 추가
}