
function validateSearch() {
    const searchInput = document.querySelector('input[name="search"]').value;

    if (!searchInput || /\s/.test(searchInput)) {
        alert("검색어를 입력해주세요.");
        return false;
    }
    return true;
}
