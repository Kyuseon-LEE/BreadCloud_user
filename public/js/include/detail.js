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