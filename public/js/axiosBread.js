$(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageNum = urlParams.get('pageNum') || 1; // 기본값을 1로 설정

    axios_bread_list(pageNum); // 페이지 로드되기 전 데이터를 불러오기
    axios_cake_list(pageNum);
    axios_sandwich_list(pageNum);
});

function axios_bread_list(pageNum) {
    axios.get(`/category/bread_list?pageNum=${pageNum}`)
        .then(response => {
            console.log('통신성공!');
            const breadlist = response.data.list;
            const pageMaker = response.data.pageMaker; // pageMaker 변수 추가
            
            let list = '';

            // breadlist의 각 아이템을 렌더링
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

            renderPaginationButtons(pageMaker); // pageMaker 전달
        })
        .catch(error => {
            console.log("[axios_list] 통신에러!", error);
        });
}

function renderPaginationButtons(pageMaker) {
    console.log("renderPaginationButtons()");
    let pagination = '';

    // 이전 페이지 버튼
    if (pageMaker.prev) {
        pagination += `<button onclick="axios_bread_list(${pageMaker.startPage - 1})">이전</button>`;
    }

    // 페이지 번호 버튼
    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {
        pagination += `<button onclick="axios_bread_list(${i})" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    // 다음 페이지 버튼
    if (pageMaker.next) {
        pagination += `<button onclick="axios_bread_list(${pageMaker.endPage + 1})">다음</button>`;
    }

    $('#pagination_wrap').html(pagination); // 버튼을 페이지네이션 컨테이너에 추가
}

//케이크 페이지네이션
function axios_cake_list(pageNum) {
    axios.get(`/category/cake_list?pageNum=${pageNum}`)
        .then(response => {
            console.log('통신성공!');
            const cakelist = response.data.list;
            const pageMaker = response.data.pageMaker; // pageMaker 변수 추가
            
            let list = '';

            // breadlist의 각 아이템을 렌더링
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

            $('.best_cake_item_wrap').html(list);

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



//샌드위치 페이지네이션
function axios_sandwich_list(pageNum) {
    axios.get(`/category/sandwich_list?pageNum=${pageNum}`)
        .then(response => {
            console.log('통신성공!');
            const sandwichlist = response.data.list;
            const pageMaker = response.data.pageMaker; // pageMaker 변수 추가
            
            let list = '';

            // breadlist의 각 아이템을 렌더링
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

            $('.best_sandwich_item_wrap').html(list);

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