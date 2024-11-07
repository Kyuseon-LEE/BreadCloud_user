// 최초 페이지 로딩 시 데이터 요청
$(document).ready(function() {
    fetchFaqList(1, 'all');  // 초기 데이터 로딩

    $('#faq-category').change(function() {
        const selectedCategory = $(this).val();
        fetchFaqList(1, selectedCategory);  // 카테고리 선택 시 데이터 요청
    });
});

// 페이지 버튼 클릭 시 데이터 요청
function fetchFaqList(pageNum, category) {
    axios.post('/notion/getList', {
        pageNum: pageNum,
        amount: 10,
        category: category  
    })
    .then(response => {
        console.log("Successful axios communication.");
        const faqList = response.data.list;
        const pageMaker = response.data.pageInfo;

        renderFaqList(faqList); 
        renderPagination(pageMaker); 
    })
    .catch(error => {
        console.error("Error fetching data", error);
    });
}

// 페이지네이션 버튼 클릭 시 해당 페이지로 데이터 요청
function renderPagination(pageMaker) {
    let pagination = '';

    // 이전 버튼
    if (pageMaker.prev) {
        pagination += `<button onclick="fetchFaqList(${pageMaker.startPage - 1})">이전</button>`;
    }

    // 페이지 번호 버튼
    for (let i = pageMaker.startPage; i <= pageMaker.totalPage; i++) {  
        pagination += `<button onclick="fetchFaqList(${i})" class="${i === pageMaker.pageNum ? 'active' : ''}">${i}</button>`;
    }

    // 다음 버튼
    if (pageMaker.next) {
        pagination += `<button onclick="fetchFaqList(${pageMaker.endPage + 1})">다음</button>`;
    }

    $('#pagination_wrap').html(pagination);
}

// FAQ 목록 렌더링
function renderFaqList(faqList) {
    let tableBody = $('tbody');
    tableBody.empty();

    // FAQ 항목을 테이블에 추가
    faqList.forEach(function(faq) {
        let row = `
            <tr class="faq-row">
                <td>${faq.FAQ_NO}</td>
                <td>${faq.FAQ_CATEGORY}</td>
                <td>${faq.FAQ_TITLE}</td>
            </tr>
            <tr class="faq-content-row">
                <td colspan="3" style="padding:0; margin:0; border:0;">
                    <div class="faq-content">${faq.FAQ_CONTENT}</div>
                </td>
            </tr>
        `;
        tableBody.append(row);
    });

    // FAQ 항목 클릭 시 상세 내용을 슬라이드 토글
    $('.faq-row').on('click', function() {
        $(this).next('.faq-content-row').find('.faq-content').slideToggle();
    });
}

