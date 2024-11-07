$(document).ready(function() {
    console.log("Complete to read into document");
    const socket = io('http://localhost:4000');

    // 서버로부터 수신한 메시지 표시
    socket.on('chat message', (data) => {
        const messageDiv = $('#chat');
        console.log("data --->", data)
        const messageWrapper = $('<div></div>').addClass('message-wrapper');
        const newMessage = $('<div></div>').addClass('message').text(data);

    // 이미지가 있는 경우 이미지 태그 추가
    if (data.imgName) {
        const img = $('<img>')
            .attr('src', `/messageImg/${data.imgName}`)
            .css({ width: '100px', height: '100px', cursor: 'pointer' });

        newMessage.append(img);

        // 이미지 클릭 시 모달 표시
        img.on('click', function() {
            $('#modalImage').attr('src', $(this).attr('src'));
            $('#imageModal').css('display', 'flex');
        });

        // 모달 닫기
        $('#closeModal').on('click', function() {
            $('#imageModal').css('display', 'none');
        });

        // 모달 외부 클릭 시 닫기
        $(window).on('click', function(event) {
            if (event.target.id === 'imageModal') {
                $('#imageModal').css('display', 'none');
            }
        });
    }

    // 시간 표시를 위한 span 추가
    const timeSpan = $('<span></span>').addClass('message-time').text(data.time);
    newMessage.append(timeSpan);

    // 메시지가 유저 또는 관리자에 따라 다른 클래스 적용
    if (data.isUserMessage) {
        messageWrapper.addClass('user-message');
    } else {
        messageWrapper.addClass('admin-message'); // 관리자의 메시지에 대한 스타일 클래스
    }

    messageWrapper.append(newMessage);
    messageDiv.append(messageWrapper);
    messageDiv.scrollTop(messageDiv[0].scrollHeight);
});

// 유저가 메시지 보내기
$(document).on('click', '.sendBtn', async () => {
    const message = $('input[name="message"]').val();
    const fileInput = $('#imageInput')[0];
    const formData = new FormData();

    if (message.trim()) {
        formData.append('message', message);

        // 파일이 선택된 경우 FormData에 추가
        if (fileInput.files.length > 0) {
            formData.append('file', fileInput.files[0]);
        }

        // 현재 시간을 HH:mm 형식으로 얻기
        const now = new Date();
        const hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const period = hours >= 12 ? '오후' : '오전';
        const formattedHours = String(hours % 12 || 12).padStart(2, '0'); // 12시간제로 변환
        const time = `${period} ${formattedHours}:${minutes}`;
        
        try {
            const response = await axios.post('/QnA/saveChatting', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            // 입력창 초기화
            $('input[name="message"]').val('');
            fileInput.value = '';
            $('#preview_container').css('display', 'none'); 

            const msg = response.data.message;
            const imgName = response.data.imgName;

            // 여기서부터 수정
            socket.emit('chat message',  {msg, imgName});
            socket.emit('chat message',  imgName);

        } catch (error) {
            console.error('서버 요청 실패:', error);
        }
    }
});

    previewImg();
});


// 파일 첨부 이미지 미리보기
function previewImg() {
    $('#imageInput').on('change', (event) => {
        const file = event.target.files[0];
        const previewContainer = $('#preview_container');
        const preview = $('#preview');
        
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.attr('src', e.target.result);
                previewContainer.css('display', 'flex');
            };
            reader.readAsDataURL(file);
        } else {
            preview.attr('src', '');
            previewContainer.css('display', 'none');
        }
    });
}