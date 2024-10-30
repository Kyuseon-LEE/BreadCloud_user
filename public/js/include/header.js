document.querySelector('.menu li:nth-child(7) a').addEventListener('click', function() {
    const barMenu = document.querySelector('.menu_bar');
    const arrowIcon = document.querySelector('.menu li:nth-child(5) span');


    if (barMenu.style.display === 'none' || barMenu.style.display === '') {
        barMenu.style.display = 'block';
        arrowIcon.textContent = 'keyboard_arrow_up'; // 아이콘을 위쪽 화살표로 변경
    } else {
        barMenu.style.display = 'none';
        arrowIcon.textContent = 'keyboard_arrow_down'; // 아이콘을 아래쪽 화살표로 되돌림
    }
    
});