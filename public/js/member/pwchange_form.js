function pwChangeForm() {
    console.log('pwChangeForm()');

    let newPw = document.forms['pwchange_form']['m_new_pw'].value;
    let newPwAgain = document.forms['pwchange_form']['m_new_pw_again'].value;
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/;

    if (newPw === "") {
        alert("새 비밀번호를 입력해주세요");
        return false;

    } else if (!passwordRegex.test(newPw)) {
        alert('비밀번호는 8자 이상이어야 하며, 알파벳, 숫자, 특수문자가 모두 포함되어야 합니다.');
        return false;

    } else if (newPwAgain === "") {
        alert("새 비밀번호를 한번 더 입력해주세요");
        return false;
    }

    // 새 비밀번호와 새 비밀번호 확인이 일치하는지 체크
    else if (newPw !== newPwAgain) {
        alert('새 비밀번호와 새 비밀번호 확인이 일치하지 않습니다');
        return;
    }

    // 폼 제출
    document.forms['pwchange_form'].submit();

}