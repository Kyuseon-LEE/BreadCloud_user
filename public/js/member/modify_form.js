function modifyForm() {
    console.log('modifyForm()');

    let form = document.modify_form;

    if (form.m_nickname.value === '') {
        alert('닉네임을 입력하세요');
        form.m_nickname.focus();

    } else if (form.m_nickname.value.length > 10) {
        alert('닉네임은 10글자 이하로 입력해주세요');
        form.m_nickname.focus();

    } else if (form.m_mail.value === '') {
        alert('메일주소를 입력하세요');
        form.m_mail.focus();

    } else if (form.m_phone.value === '') {
        alert('전화번호를 입력하세요');
        form.m_phone.focus();
        
    } else {
        form.submit();

    }

}


// function resetForm () {
//     console.log('resetForm()');

//     $('div.profile_thum_wrap').css('display', 'block');
//     $('input[name="profile_thum"]').css('display', 'none');

//     document.modify_form.reset();

// }

// $(document).ready(function() {
//     console.log('DOCUMENT READY');

//     initEvents();

// });

// function initEvents() {
//     console.log('initEvents()');

//     $(document).on('change', 'input[name="cover_profile_thum_delete"]', function() {
        
//         if ($(this).prop("checked")) {
//             $('input[name="profile_thum"]').css('display', 'inline-block');
//             $('div.profile_thum_wrap').css('display', 'none');

//         } else {
//             $('input[name="profile_thum"]').css('display', 'none');
//             $('div.profile_thum_wrap').css('display', 'block');

//         }

//     });

//     $(document).on('click', 'div.profile_thum_wrap a', function(){
        
//         $('#profile_modal_wrap').css('display', 'block');

//     });

//     $(document).on('click', '#profile_modal_wrap div.profile_thum_close a', function(){
        
//         $('#profile_modal_wrap').css('display', 'none');

//     });

//     $(document).on('click', '#profile_modal_wrap div.pre_btn a', function() {
        
//         curIdx--;
//         if (curIdx < 0) {
//             curIdx = thumNames.length - 1;
//         }

//         $('#profile_modal_wrap div.thum img').attr('src', `/${loginedMId}/${thumNames[curIdx].PT_NAME}`);

//     });

//     $(document).on('click', '#profile_modal_wrap div.next_btn a', function() {
                
//         curIdx++;
//         if (curIdx >= thumNames.length) {
//             curIdx = 0;
//         }

//         $('#profile_modal_wrap div.thum img').attr('src', `/${loginedMId}/${thumNames[curIdx].PT_NAME}`);

//     });

// }

// let currentImageIndex = 0;

// function loadProfileThumbnail(thumNames) {
//     const imgElement = document.getElementById('profile-image');
//     if (thumNames.length > 0) {
//         imgElement.src = `/${thumNames[currentImageIndex].PT_NAME}`;
//     } else {
//         imgElement.src = '/img/default_profile_thum.png';
//     }
// }

// function showPrevious() {
//     currentImageIndex = (currentImageIndex - 1 + thumNames.length) % thumNames.length;
//     loadProfileThumbnail(thumNames);
// }

// function showNext() {
//     currentImageIndex = (currentImageIndex + 1) % thumNames.length;
//     loadProfileThumbnail(thumNames);
// }

// window.onload = function() {
//     loadProfileThumbnail(thumNames);
// };