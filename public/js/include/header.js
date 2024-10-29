<<<<<<< HEAD
document.querySelector('.menu .cus_service a').addEventListener('click', function() {
    const barMenu = document.querySelector('.bar');
    const arrowIcon = document.querySelector('.menu .cus_service span');
=======
document.querySelector('.menu li:nth-child(5) a').addEventListener('click', function() {
    const barMenu = document.querySelector('.menu_bar');
    const arrowIcon = document.querySelector('.menu li:nth-child(5) span');
>>>>>>> 4c4a5d7fd30c915a60b41fd072c59b586a3528b5

    if (barMenu.style.display === 'none' || barMenu.style.display === '') {
        barMenu.style.display = 'block';
        arrowIcon.textContent = 'keyboard_arrow_up'; // 아이콘을 위쪽 화살표로 변경
    } else {
        barMenu.style.display = 'none';
        arrowIcon.textContent = 'keyboard_arrow_down'; // 아이콘을 아래쪽 화살표로 되돌림
    }
});