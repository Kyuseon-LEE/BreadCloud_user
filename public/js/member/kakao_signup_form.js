function kakaoSignupForm() {
    console.log('kakaoSignupForm()');

    let form = document.kakao_signup_form;
    if (form.m_mail.value === '') {
        alert('이메일을 입력하세요');
        form.m_mail.focus();

    } else if (form.m_phone.value === '') {
        alert('전화번호를 입력하세요');
        form.m_phone.focus();

    } else {
        form.submit();
    }
}