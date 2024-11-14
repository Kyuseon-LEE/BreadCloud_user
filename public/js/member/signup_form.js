function signupForm() {
    console.log('signupForm()');

    let form = document.signup_form;
    const idRegex = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z0-9]{6,}$/; // 알파벳과 숫자가 포함된 6자 이상의 아이디
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/;

    if (form.m_id.value === '') {
        alert('아이디를 입력하세요');
        form.m_id.focus();

    } else if (!idRegex.test(form.m_id.value)) {
        alert('아이디는 6자 이상이어야 하며, 알파벳과 숫자가 모두 포함되어야 합니다');
        form.m_id.focus();

    } else if (form.m_pw.value === '') {
        alert('비밀번호를 입력하세요');
        form.m_pw.focus();

    } else if (!passwordRegex.test(form.m_pw.value)) {
        alert('비밀번호는 8자 이상이어야 하며, 알파벳, 숫자, 특수문자가 모두 포함되어야 합니다.');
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
