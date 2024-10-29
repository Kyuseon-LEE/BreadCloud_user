$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1; // 기본값을 1로 설정

    axios_cake_list(pageNum);

});

//케이크 페이지네이션
function axios_cake_list(pageNum) {
    axios.get(`/category/cake_list?pageNum=${pageNum}`)
        .then(response => {
            console.log('통신성공!');
            const cakelist = response.data.list;
            console.log('cakelist', cakelist)
            const pageMaker = response.data.pageMaker; // pageMaker 변수 추가
            
            let list = '';

            // breadlist의 각 아이템을 렌더링
            cakelist.forEach(cake => {
                list += `
                    <div class="best_bread_item">
                        <a href="/product/?no=${cake.B_NO}">
                            <img src="${cake.B_IMG_NAME1}">
                        </a>
                        <input type="hidden" name="b_no" value="${cake.B_NO}">
                        <div class="box">
                            <p><a href="#none">WISH</a></p>
                            <p><a href="#none">ADD</a></p>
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

            $('.best_bread_item_wrap').html(list);

            cakeRenderPaginationButtons(pageMaker); // pageMaker 전달
        })
        .catch(error => {
            // console.log("[axios_list] 통신에러!", error);
        });
}

function cakeRenderPaginationButtons(pageMaker) {
    console.log("cakeRenderPaginationButtons()");
    let pagination = '';

    // 이전 페이지 버튼
    if (pageMaker.prev) {
        pagination += `<button onclick="axios_cake_list(${pageMaker.startPage - 1})">이전</button>`;
    }

    // 페이지 번호 버튼
    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_cake_list(${i})" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    // 다음 페이지 버튼
    if (pageMaker.next) {
        pagination += `<button onclick="axios_cake_list(${pageMaker.endPage + 1})">다음</button>`;
    }

    $('#pagination_wrap').html(pagination); // 버튼을 페이지네이션 컨테이너에 추가
}

