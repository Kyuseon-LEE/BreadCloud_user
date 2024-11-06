function pwChangeForm() {
    console.log('pwChangeForm()');

    // const currentPw = document.getElementById('password-container').dataset.currentPw;

    // console.log('Current Password from session: ', currentPw);

    let newPw = document.forms['pwchange_form']['m_new_pw'].value;
    let newPwAgain = document.forms['pwchange_form']['m_new_pw_again'].value;

    if (newPw === "") {
        alert("새 비밀번호를 입력해주세요");
        return false;
    }

    if (newPwAgain === "") {
        alert("새 비밀번호를 한번 더 입력해주세요");
        return false;
    }

    // 새 비밀번호와 새 비밀번호 확인이 일치하는지 체크
    if (newPw !== newPwAgain) {
        alert('새 비밀번호와 새 비밀번호 확인이 일치하지 않습니다');
        return;
    }

    // // 현재 비밀번호와 새 비밀번호가 같은지 체크
    // if (newPw.trim() === currentPw.trim()) {
    //     alert('현재 비밀번호와 새 비밀번호는 같을 수 없습니다');
    //     return;
    // }

    // 폼 제출
    document.forms['pwchange_form'].submit();

}