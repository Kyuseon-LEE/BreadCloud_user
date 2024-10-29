function writeForm() {
    console.log('writeForm()');

    let form = document.write_form;
    if (!form.rating.value) { 
        alert('별점을 선택하세요');

    } else if(!form.comment.value) {
        alert('리뷰를 입력해주세요');
        form.comment.focus();
    } else {
        form.submit();
    }
}
// 디테일 메뉴바
function showSection(sectionId, liElement) {

    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.bar li').forEach(li => {
        li.classList.remove('active');
    });

    liElement.classList.add('active');
}

// QNA
function toggleAnswer(index) {
    const answerRow = document.getElementById(`answer-${index}`);
    if (answerRow) {
        answerRow.style.display = answerRow.style.display === "none" ? "table-row" : "none";
    }
}
// QNA 팝업
function openQnAPopup() {
    const b_no = document.querySelector("#qa").getAttribute("data-bno"); // 제품 번호 가져오기
    const popupWidth = 500;
    const popupHeight = 600;
    const popupLeft = (window.screen.width / 2) - (popupWidth / 2);
    const popupTop = (window.screen.height / 2) - (popupHeight / 2);

    window.open(
        `/product/qna/new?b_no=${b_no}`, // Q&A 작성 페이지 URL
        'QnAPopup', 
        `width=${popupWidth},height=${popupHeight},top=${popupTop},left=${popupLeft},resizable=yes,scrollbars=yes`
    );
}


