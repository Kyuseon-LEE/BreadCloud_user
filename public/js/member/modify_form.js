function modifyForm() {
    console.log('modifyForm()');

    let form = document.modify_form;

    if (form.m_nickname.value === '') {
        alert('닉네임을 입력하세요');
        form.m_nickname.focus();

    } else if (form.m_nickname.value.length > 10) {
        alert('닉네임은 10글자 이하로 입력해주세요');
        form.m_nickname.focus();

    } else if (form.m_mail.value === '') {
        alert('메일주소를 입력하세요');
        form.m_mail.focus();

    } else if (form.m_phone.value === '') {
        alert('전화번호를 입력하세요');
        form.m_phone.focus();
        
    } else {
        form.submit();

    }

}


