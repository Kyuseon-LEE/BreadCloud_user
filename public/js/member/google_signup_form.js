function googleSignupForm() {
    console.log('googleSignupForm()');

    let form = document.google_signup_form;
    if (form.m_phone.value === '') {
        alert('전화번호를 입력하세요');
        form.m_phone.focus();

    } else {
        form.submit();
    }
}