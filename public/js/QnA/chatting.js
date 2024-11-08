$(document).ready(function() {
    const socket = io("http://localhost:3000");

    function chatRoom() {
        console.log("[클라이언트]chatRoom()");

        axios.post('/QnA/joinChatRoom')
            .then(response => {
                console.log("[채팅룸]axios 통신이 성공적으로 완료되었습니다.");
                const chatRoomId = response.data.chatRoomId;

                sendMessage(chatRoomId);
                socket.emit('setUserId', chatRoomId); //chatRoomdID = userId
            })
            .catch(error => {
                console.log("[채팅룸]axios 통신에 실패했습니다.", error);
            });
    }

    chatRoom();

    function sendMessage(chatRoomId) {
        // 채팅 메시지 DB에 입력
        $('#sendBtn').on('click', (e) => {
            e.preventDefault();

            const message = $('#message').val();
            const imageFile = $('#imageInput')[0];

            const formData = new FormData();
            formData.append('message', message);
            formData.append('chatRoomId', chatRoomId);

            // 이미지 파일이 선택된 경우에만 추가
            if (imageFile && imageFile.files.length > 0) {
                formData.append('imageFile', imageFile.files[0]);
            }

            axios.post('/QnA/saveMessage', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            .then(response => {
                console.log("[메시지 인서트]axios 통신이 성공적으로 이루어졌습니다.");

                $('#message').val('');
                $('#imageInput').val('');

                socket.emit('sendMessage', {
                    chatRoomId,
                    message,
                    imageFile: imageFile.files.length > 0 ? imageFile.files[0].name : null}
                    );

            })
            .catch(error => {
                console.log("[메시지 인서트]axios 통신에 실패하였습니다.", error);
            });
        });
    }

    function selectMessage () {        
        axios.post('/QnA/selectMessage')
        .then(response => {
            console.log("[메시지 불러오기] axios 통신에 성공하였습니다.");

            let messages = response.data;
            console.log("message", messages);

            renderMessage(messages);

        })
        .catch(error => {
            console.log("[메시지 불러오기] axios 통신에 실패하였습니다.", error)
        });
    }

    selectMessage();

    function renderMessage (messages) {
        const chatContainer = $('#chat');

        chatContainer.empty();

        messages.forEach(msg => {
            const messageWrapper = $('<div>').addClass('message-wrapper');

            const isUserMessage = msg.userId === '현재 로그인된 사용자 ID';

            const messageDiv = $('<div>').addClass(isUserMessage ? 'user-message' : 'ohter-message');
        })

    }

});
