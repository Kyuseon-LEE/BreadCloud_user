$(document).ready(function() {
    // 서버에 연결할 소켓 설정
    const socket = io('http://localhost:3000', {
        withCredentials: true,
        transports: ['websocket'],
        
    });

    // 채팅방에 참여 (채팅룸 ID 설정)
    function chatRoom() {
        console.log("[클라이언트] chatRoom()");

        axios.post('/QnA/joinChatRoom')
            .then(response => {
                console.log("[채팅룸] axios 통신이 성공적으로 완료되었습니다.");
                const chatRoomId = response.data.chatRoomId;
                
                // 해당 채팅방에 입장
                socket.emit('joinRoom', chatRoomId);
                socket.emit('newChatRoom', response.data);
                
                // 메시지 전송 함수에 chatRoomId 전달
                sendMessage(chatRoomId);
            })
            .catch(error => {
                console.log("[채팅룸] axios 통신에 실패했습니다.", error);
            });
    }

    chatRoom();

    // 메시지 전송 함수
    function sendMessage(chatRoomId) {
        $('#sendBtn').on('click', (e) => {
            e.preventDefault();

            const message = $('#message_input').val();
            const imageFile = $('#imageInput')[0];
            const formData = new FormData();
            formData.append('message', message);
            formData.append('chatRoomId', chatRoomId);

            if (imageFile && imageFile.files.length > 0) {
                formData.append('imageFile', imageFile.files[0]);
            }

            axios.post('/QnA/saveMessage', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            .then(response => {
                console.log("[메시지 인서트] axios 통신이 성공적으로 이루어졌습니다.");
                $('#message_input').val('');  
                $('#imageInput').val('');  

                // 서버로 메시지 전송
                socket.emit('message', {
                    chatRoomId,
                    message,
                    imageFile: imageFile.files.length > 0 ? imageFile.files[0].name : null
                });
            })
            .catch(error => {
                console.log("[메시지 인서트] axios 통신에 실패하였습니다.", error);
            });
        });
    }

    // 서버에서 메시지 수신
    socket.on('chat message', (msg) => {
        console.log("[클라이언트] 받은 메시지:", msg);

        let userSocketId = socket.id;  // 자신의 소켓 ID
        const chatContainer = $('#chat');
        const messageWrapper = $('<div>').addClass('message-wrapper');

        // 소켓 ID로 메시지 스타일 변경
        const isUserMessage = msg.socketId === userSocketId;

        const messageDiv = $('<div>').addClass(isUserMessage ? 'user-message' : 'other-message');
        const messageContent = $('<div>').addClass('message').text(msg.message);
        
        if (msg.imageFile) {
            const img = $('<img>').attr('src', '/uploads/' + msg.imageFile).addClass('message-img');
            img.on('click', function() {
                $('#modalImage').attr('src', '/uploads/' + msg.imageFile);
                $('#imageModal').show();
            });
            messageContent.append(img);
        }

        const messageTime = $('<div>').addClass('message-time').text(msg.time);
        messageDiv.append(messageContent).append(messageTime);
        messageWrapper.append(messageDiv);
        chatContainer.append(messageWrapper);
    });

    // 모달 닫기
    $('#closeModal').on('click', function() {
        $('#imageModal').hide();
    });
});
