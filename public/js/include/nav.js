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

