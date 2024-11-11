const deleteConfirm = () => {
    console.log('deleteConfirm()');

    if (confirm('정말로 회원탈퇴 하시겠습니까?')) {
        location.href = '/member/delete_confirm';
    }

}

window.addEventListener('scroll', function() {
    const nav = document.querySelector('.nav_wrap'); // 네비게이션 바 요소 선택
    const navTop = nav.offsetTop; 
    
    if (window.scrollY > navTop) {
        nav.classList.add('nav_fixed');
    } else {
        nav.classList.remove('nav_fixed'); 
    }
});

document.addEventListener("DOMContentLoaded", function () {
    const searchIcon = document.getElementById("search-icon");
    const searchContainer = document.getElementById("search-container");
    const searchInput = document.getElementById("search-input");

    searchIcon.addEventListener("click", function () {
        if (searchContainer.style.display === "none" || searchContainer.style.display === "") {
            searchContainer.style.display = "block";
            searchInput.focus(); // 검색창이 열리면 자동으로 포커스
        } else {
            searchContainer.style.display = "none";
        }
    });
});

function searchProducts() {
    const query = document.getElementById("search-input").value.trim();
    if (query) {
        // 검색 결과 페이지로 이동하면서 검색어를 query 파라미터로 전달
        window.location.href = `/search?query=${encodeURIComponent(query)}`;
    } else {
        alert("검색어를 입력해주세요.");
    }
}

// Enter 키로 검색
document.getElementById("search-input").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        searchProducts();
    }
});


