function pwCheckForm() {
    console.log('pwCheckForm()');

    let currentPassword = document.forms["pwcheck_form"]["currentPassword"].value;

    if (currentPassword === "") {
        alert("현재 비밀번호를 입력해주세요");
        return false;
    }

    document.forms["pwcheck_form"].submit();

}

    // let form = document.pwcheck_form;
    // if (form.m_pw.value === '') {
    //     alert('비밀번호를 입력하세요');
    //     form.m_pw.focus();

    // } else {
    //     form.submit();
    // }
