function signupForm() {
    console.log('signupForm()');

    let form = document.signup_form;
    if (form.m_id.value === '') {
        alert('아이디를 입력하세요');
        form.m_id.focus();

    } else if (form.m_pw.value === '') {
        alert('비밀번호를 입력하세요');
        form.m_pw.focus();

    } else if (form.m_pw_again.value === '' ) {
        alert('비밀번호를 한번 더 입력해주세요');
        form.m_pw_again.focus();

    } else if (form.m_pw_again.value !== form.m_pw.value ) {
        alert('비밀번호가 일치하지 않습니다 다시 확인해주세요');
        form.m_pw_again.focus();

    } else if (form.m_nickname.value === '') {
        alert('닉네임을 입력하세요');
        form.m_nickname.focus();

    } else if (form.m_nickname.value.length > 10) {
        alert('닉네임은 10글자 이하로 입력해주세요');
        form.m_nickname.focus();

    } else if (!form.m_gender.value) {
        alert('성별을 선택해주세요');
        return false;

    } else if (form.m_age.value === '') {
        alert('연령대를 선택해주세요');
        form.m_age.focus();
        return false;

    } else if (form.m_mail.value === '') {
        alert('이메일을 입력하세요');
        form.m_mail.focus();

    }  else if (form.m_phone.value === '') {
        alert('전화번호를 입력하세요');
        form.m_phone.focus();

    } else if (isNicknameAvailable === true) {
        alert('닉네임 중복확인을 진행해주세요')

    } else if (isNicknameAvailable === false) {
        form.submit();
    }
    
}


        let isNicknameAvailable = true;

        $(document).ready(function() {
           $('#nicknameCheckBtn').click(function() {
                let nickname = $('#m_nickname').val();

                if (nickname === "") {
                    alert("닉네임을 입력해주세요.");
                    return;
                }

                $.ajax({
                    url: '/member/check_nickname',  // 중복확인 라우터
                    type: 'POST',
                    data: { nickname: nickname }, // 서버로 닉네임 전송
                    success: function(response) {
                        console.log('서버 응답: ', response);
                        
                        if (response.isAvailable === true) {
                            // 닉네임이 이미 사용 중이라면 경고 메시지 출력
                            alert("이미 사용 중인 닉네임입니다. 다른 닉네임을 사용해주세요");
                            isNicknameAvailable = true;
                        } else if (nickname.length > 10) {
                            alert("닉네임은 10글자 이하로 입력해주세요");
                            isNicknameAvailable = true;

                        } else if (response.isAvailable === false) {
                            // 닉네임이 사용 가능하다면 폼을 제출
                            alert("사용 가능한 닉네임입니다");
                            isNicknameAvailable = false;
                        }
                    },
                    error: function(error) {
                        console.error("닉네임 중복 확인 오류", error);
                        alert("닉네임 중복 확인 중 오류가 발생했습니다");
                    }
                });
           }); 
        });



// $(document).ready(function() {
//     let isNicknameAvailable = true; // 닉네임 상태

//     // 닉네임 중복 확인 버튼 클릭 이벤트
//     $('#nicknameCheckBtn').click(function() {
//         let nickname = $('#m_nickname').val();

//         if (nickname === "") {
//             alert("닉네임을 입력해주세요.");
//             return;
//         }

//         // 서버로 AJAX 요청하여 닉네임 중복 확인
//         checkNicknameAvailability(nickname).then(isAvailable => {
//             if (isAvailable) {
//                 alert("이미 사용 중인 닉네임입니다. 다른 닉네임을 사용해주세요");
//                 isNicknameAvailable = true;
//             } else {
//                 alert("사용 가능한 닉네임입니다");
//                 isNicknameAvailable = false;
//             }
//         }).catch(error => {
//             console.error("닉네임 중복 확인 오류", error);
//             alert("닉네임 중복 확인 중 오류가 발생했습니다");
//             isNicknameAvailable = true;  // 오류 발생 시 중복으로 간주
//         });
//     });

//     // 회원가입 폼 제출
//     window.signupForm = async function signupForm() {
//         console.log('signupForm()');

//         let form = document.signup_form;
        
//         // 기본 유효성 검사
//         if (form.m_id.value === '') {
//             alert('아이디를 입력하세요');
//             form.m_id.focus();
//             return;
//         } else if (form.m_pw.value === '') {
//             alert('비밀번호를 입력하세요');
//             form.m_pw.focus();
//             return;
//         } else if (form.m_pw_again.value === '' ) {
//             alert('비밀번호를 한번 더 입력해주세요');
//             form.m_pw_again.focus();
//             return;
//         } else if (form.m_pw_again.value !== form.m_pw.value ) {
//             alert('비밀번호가 일치하지 않습니다 다시 확인해주세요');
//             form.m_pw_again.focus();
//             return;
//         } else if (form.m_nickname.value === '') {
//             alert('닉네임을 입력하세요');
//             form.m_nickname.focus();
//             return;
//         } else if (form.m_nickname.value.length > 10) {
//             alert('닉네임은 10글자 이하로 입력해주세요');
//             form.m_nickname.focus();
//             return;
//         } else if (!form.m_gender.value) {
//             alert('성별을 선택해주세요');
//             return false;
//         } else if (form.m_age.value === '') {
//             alert('연령대를 선택해주세요');
//             form.m_age.focus();
//             return false;
//         } else if (form.m_mail.value === '') {
//             alert('이메일을 입력하세요');
//             form.m_mail.focus();
//             return false;
//         } else if (form.m_phone.value === '') {
//             alert('전화번호를 입력하세요');
//             form.m_phone.focus();
//             return false;
//         }

//         // 닉네임 중복 확인이 완료될 때까지 기다림
//         if (isNicknameAvailable) {
//             alert("닉네임 중복확인을 진행해주세요");
//             return;
//         } else {
//             // FormData를 이용하여 폼 데이터와 파일을 함께 전송
//             let formData = new FormData(form);

//             // AJAX를 사용하여 폼 데이터를 서버로 전송
//             $.ajax({
//                 url: '/member/id_confirm',  // 서버로 전송할 URL
//                 type: 'POST',
//                 data: formData,  // FormData 객체 전달
//                 processData: false,  // 데이터가 폼 데이터이므로 자동으로 처리하지 않음
//                 contentType: false,  // 서버에서 파일을 받을 수 있도록 처리
//                 success: function(response) {
//                     console.log("서버 응답: ", response);
//                     // 응답에 따라 추가적인 처리를 진행
//                     if (response.success) {
//                         alert("회원가입이 완료되었습니다.");
//                         window.location.href = '/login';  // 예시: 로그인 페이지로 리다이렉션
//                     } else {
//                         alert("회원가입 실패: " + response.message);
//                     }
//                 },
//                 error: function(xhr, status, error) {
//                     console.error("폼 제출 오류", error);
//                     alert("회원가입 중 오류가 발생했습니다.");
//                 }
//             });
//         }
//     }

//     // 닉네임 중복 확인 함수 (Promise로 처리)
//     function checkNicknameAvailability(nickname) {
//         return new Promise((resolve, reject) => {
//             $.ajax({
//                 url: '/member/check_nickname',  // 중복확인 라우터
//                 type: 'POST',
//                 data: { nickname: nickname },  // 서버로 닉네임 전송
//                 success: function(response) {
//                     console.log('서버 응답: ', response);
//                     if (response.isAvailable === true) {
//                         resolve(true);  // 닉네임이 이미 사용 중이라면 true 반환
//                     } else {
//                         resolve(false);  // 닉네임이 사용 가능하면 false 반환
//                     }
//                 },
//                 error: function(error) {
//                     console.error("닉네임 중복 확인 오류", error);
//                     reject(error);  // 오류 발생 시 Promise가 reject됨
//                 }
//             });
//         });
//     }
// });
