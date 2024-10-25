function modifyForm() {
    console.log('modifyForm()');

    let form = document.modify_form;
    if (form.t_title.value === '') {
        alert('제목을 작성하세요');
        form.t_title.focus();

    } else if (form.t_body.value === '') {
        alert('내용을 작성하세요');
        form.t_body.focus();

    } else if (form.t_expiration_date.value === '') {
        alert('유효기간을 설정하세요');
        form.t_expiration_date.focus();

    } else {
        form.submit();

    }

}