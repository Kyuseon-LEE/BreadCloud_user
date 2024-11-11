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
                    }), // 서버로 아이디, 이메일 전송
                    success: function(response) {
                        console.log('서버 응답: ', response);
                        
                        // 응답에서 메시지가 있으면 그 메시지를 알림으로 표시
                        if (response.message) {
                            alert(response.message);    // 메시지를 알림으로 띄우기
                        }

                        // 서버에서 보낸 다른 정보를 사용하여 추가 작업을 할 수 있음
                        // 예를 들어, 비밀번호 변경 화면으로 이동하거나 상태를 표시할 수 있음
                        if (response.message === '임시 비밀번호가 이메일로 발송되었습니다.') {
                            // 예: 비밀번호 변경 화면으로 리디렉션
                            // window.location.href = '/member/password_change';
                            window.location.href = '/member/pw_sendmail';  // 임시 비밀번호 발송 후 페이지
                        }

                        // 비밀번호 찾기 실패 처리
                        if (response.status === 404) {
                            // 예: 사용자에게 회원 정보가 없다고 알림
                            alert('일치하는 회원 정보가 없습니다')
                        }
                        
                        // if (response.memberId) {
                        //     $('#idStatus').text("회원의 아이디는 " + response.memberId + "입니다.").css('color', 'green');
                        // } 
                    },
                    error: function(xhr, status, error) {
                        // 서버에서 오류가 발생했을 때 처리
                        console.error("비밀번호 찾기 요청 실패:", error);
                        alert("서버 오류가 발생했습니다. 나중에 다시 시도해주세요.");
                        // console.error("비밀번호 확인 오류", error);
                        // $('#idStatus').text("아이디를 찾을 수 없습니다.").css('color', 'red');
                    }
                });
           }); 
        });