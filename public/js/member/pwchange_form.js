function pwChangeForm() {
    console.log('pwChangeForm()');

    let form = document.pwchange_form;
    if (form.m_pw.value === '') {
        alert('현재 비밀번호를 입력하세요');
        form.m_pw.focus();

    } else if (form.m_new_pw.value === '') {
        alert('새로운 비밀번호를 입력하세요');
        form.m_new_pw.focus();

    } else if (form.m_new_pw.value === form.m_pw.value) {
        alert('현재 비밀번호와 같은 번호를 입력할 수 없습니다 새로운 비밀번호를 입력해주세요');
        form.m_new_pw.focus();

    } else if (form.m_new_pw_again.value === '') {
        alert('새로운 비밀번호를 한번 더 입력하세요');
        form.m_new_pw_again.focus();

    } else if (form.m_new_pw_again.value !== form.m_new_pw.value) {
        alert('비밀번호가 일치하지 않습니다 다시 확인해주세요');
        form.m_new_pw_again.focus();

    } else {
        form.submit();

    }
}