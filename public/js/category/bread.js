// 페이지 로드 시 기본 데이터 불러오기
$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1;
    const sortOption = $('#sortFilter').val(); // 기본 정렬 기준

    axios_bread_list(pageNum, sortOption);
});

// 필터가 변경될 때 호출되는 함수
function applyFilter() {
    const pageNum = 1; // 필터 변경 시 첫 페이지부터 시작
    const sortOption = $('#sortFilter').val();
    axios_bread_list(pageNum, sortOption);
}

// 빵 리스트 불러오기 함수
function axios_bread_list(pageNum, sortOption) {
    axios.get(`/category/bread_list?pageNum=${pageNum}&sort=${sortOption}`)
        .then(response => {
            console.log('통신성공!');
            const breadlist = response.data.list;
            const pageMaker = response.data.pageMaker;

            let list = '';
            breadlist.forEach(bread => {
                list += `
                    <div class="best_bread_item">
                        <a href="/product/?no=${bread.B_NO}">
                            <img src="${bread.B_IMG_NAME1}">
                        </a>
                        <input type="hidden" name="b_no" value="${bread.B_NO}">
                        <div class="box">
                            <p><a href="#none">WISH</a></p>
                            <p><a href="#none">ADD</a></p>
                        </div>
                        <a href="/product/?no=${bread.B_NO}">
                            <p class="name">${bread.B_NAME}</p>
                        </a>
                        <p class="price">${Number(bread.B_PRICE).toLocaleString('ko-KR', { maximumFractionDigits: 0 })}</p>
                        <p class="score">평점 ${bread.B_RANK}</p>
                        <p class="score">리뷰 ${bread.review_count}</p>
                    </div>
                `;
            });

            $('.best_bread_item_wrap').html(list);
            renderPaginationButtons(pageMaker);
        })
        .catch(error => {
            console.log("[axios_bread_list] 통신에러!", error);
        });
}

// 페이지네이션 버튼 렌더링 함수
function renderPaginationButtons(pageMaker) {
    let pagination = '';

    if (pageMaker.prev) {
        pagination += `<button onclick="axios_bread_list(${pageMaker.startPage - 1}, $('#sortFilter').val())">이전</button>`;
    }

    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_bread_list(${i}, $('#sortFilter').val())" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    if (pageMaker.next) {
        pagination += `<button onclick="axios_bread_list(${pageMaker.endPage + 1}, $('#sortFilter').val())">다음</button>`;
    }

    $('#pagination_wrap').html(pagination);
}
