function idFindForm() {
    console.log('idFindForm()');

    let form = document.id_find_form;
    if (form.m_nickname.value === '') {
        alert('닉네임을 입력하세요');
        form.m_nickname.focus();

    } else if (form.m_mail.value === '') {
        alert('이메일을 입력하세요');
        form.m_mail.focus();

    } else {
        form.submit();
    }
}


        $(document).ready(function() {
           $('#idFindFormBtn').click(function() {
                let nickname = $('#m_nickname').val();
                let mail = $('#m_mail').val();

                if (nickname === "") {
                    return;

                } else if (mail === "") {
                    return;

                }


                $.ajax({
                    url: '/member/id_find_confirm',  
                    type: 'POST',
                    data: { nickname: nickname, 
                            mail: mail
                    }, // 서버로 닉네임 전송
                    success: function(res) {
                        console.log('서버 응답: ', res);
                        
                        if (res) {
                            $('#idStatus').text("회원의 아이디는 000입니다").css('color', 'green');
                        }
                    },
                    error: function(error) {
                        console.error("아이디 확인 오류", error);
                        alert("회원의 아이디 확인 중 오류가 발생했습니다");
                    }
                });
           }); 
        });