function loginForm() {
    console.log('loginForm()');

    let form = document.login_form;
    if (form.m_id.value === '') {
        alert('아이디를 입력하세요');
        form.m_id.focus();

    } else if (form.m_pw.value === '') {
        alert('비밀번호를 입력하세요');
        form.m_pw.focus();

    } else {
        form.submit();
    }
}