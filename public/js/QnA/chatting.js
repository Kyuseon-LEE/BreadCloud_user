$(document).ready(function() {
    console.log("Complete to read into document");

    previewImg();
});

// socketIo 메시지 보내기  
const socket = io();

$(document).on('click', '.send_btn', async () => {
    const message = $('input[name="message"]').val();
    const fileInput = $('#imageInput')[0];
    const formData = new FormData();

    if (message.trim()) {
        formData.append('message', message);

        // 파일이 선택된 경우 FormData에 추가
        if (fileInput.files.length > 0) {
            formData.append('file', fileInput.files[0]);
        }

        try {
            const response = await axios.post('/QnA/saveChatting', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            $('input[name="message"]').val('');
            fileInput.value = '';
            $('#preview_container').css('display', 'none'); 

            console.log('서버 응답:', response.data);
            const msg = response.data.message;
            const imgName = response.data.imgName;

            // 서버에서 보낸 메시지 수신
            socket.emit('chat message', { msg, imgName });

        } catch (error) {
            console.error('서버 요청 실패:', error);
        }
    }
});

// 소켓 메시지 수신 및 표시
socket.on('chat message', (data) => {
    const messageDiv = $('#messages'); // 메시지를 표시할 영역

    const isUserMessage = true; //실제사용자와 비교하는 로직이 필요 ex: session.m_id
    const messageWrapper = $('<div></div>').addClass('message-wrapper');

    const newMessage = $('<div></div>').addClass('message').text(data.msg);

    // 이미지가 있을 경우 이미지 태그 추가
    if (data.imgName) {
        console.log("imgName--->", data.imgName);
        const img = $('<img>').attr('src', `/messageImg/${data.imgName}`).css({ width: '100px', height: '100px' });
        newMessage.append(img);
    }

    if(isUserMessage){
        messageWrapper.addClass('user-message');
    } else {
        messageWrapper.addClass('other-message');
    }

    messageWrapper.append(newMessage);
    messageDiv.append(messageWrapper);
    messageDiv.scrollTop(messageDiv[0].scrollHeight);
});

// 파일첨부 이미지 확인
function previewImg() {
    $('#imageInput').on('change', (event) => {
        const file = event.target.files[0];
        const previewContainer = $('#preview_container');
        const preview = $('#preview');
        if (file) {
            console.log(`선택한 파일: ${file.name}`);

            const reader = new FileReader();

            reader.onload = function(e) {
                preview.attr('src', e.target.result);
                previewContainer.css('display', 'flex');
                preview.css('display', 'block');
                // preview.css('width', '300px');
            };

            reader.readAsDataURL(file);
        } else {
            console.log("파일이 선택되지 않았습니다.");
            preview.attr('src', '');
            preview.css('display', 'none'); 
        }
    });
}
