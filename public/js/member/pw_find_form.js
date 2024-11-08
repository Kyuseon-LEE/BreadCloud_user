// function idFindForm() {
//     console.log('idFindForm()');

//     let form = document.id_find_form;
//     if (form.m_nickname.value === '') {
//         alert('닉네임을 입력하세요');
//         form.m_nickname.focus();

//     } else if (form.m_mail.value === '') {
//         alert('이메일을 입력하세요');
//         form.m_mail.focus();

//     } else {
//         form.submit();
//     }
// }    


        $(document).ready(function() {
           $('#pwFindFormBtn').click(function(event) {
                event.preventDefault();

                let id = $('#m_id').val();
                let mail = $('#m_mail').val();

                console.log("아이디 값: ", id);
                console.log("이메일 값: ", mail);


                if (id === "") {
                    alert('아이디 입력하세요');
                    $('#m_id').focus();            
                    return;

                } else if (mail === "") {
                    alert('이메일을 입력하세요');
                    $('#m_mail').focus();            
                    return;

                }


                $.ajax({
                    url: '/member/pw_find_confirm',  
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify({            // 데이터를 JSON 문자열로 변환
                        id: id,
                        mail: mail
                    }), // 서버로 닉네임 전송
                    success: function(response) {
                        console.log('서버 응답: ', response);
                        alert('일치하는 회원이 없습니다');
                        
                        // if (response.memberId) {
                        //     $('#idStatus').text("회원의 아이디는 " + response.memberId + "입니다.").css('color', 'green');
                        // } 
                    },
                    error: function(error) {
                        // console.error("비밀번호 확인 오류", error);
                        // $('#idStatus').text("아이디를 찾을 수 없습니다.").css('color', 'red');
                    }
                });
           }); 
        });