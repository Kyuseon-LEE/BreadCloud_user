const socket = io();

$(document).on('click', '.send_btn', () => {
    const message = $('.message').val();
    if(message.trim()) {
        socket.emit('chat message', message);
        $('.message').val('');
    }
});

//서버에서 보낸 메시지 수신
socket.on('chat message', (msg) => {
    const messageDiv = $('#messages'); //영역
    const newMessage = $('<div></div>').text(msg); //텍스트 추가

    messageDiv.append(newMessage);
    messageDiv.scrollTop(messageDiv[0].scrollHeight);
})