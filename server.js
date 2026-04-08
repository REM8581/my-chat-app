const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

// REMOVE the app.use(express.static('public')) line if it's there
// Use this instead to serve your current folder:
app.use(express.static(__dirname)); 

app.get('/', (req, res) => {
    // We send the file and explicitly tell the browser it is HTML
    res.sendFile(path.join(__dirname, 'index.html'));
});

let room1Messages = [];
let room2Messages = [];

io.on('connection', (socket) => {
    socket.on('join_room', (room) => {
        Array.from(socket.rooms).forEach(r => {
            if (r !== socket.id) socket.leave(r);
        });
        socket.join(room);
        const history = room === 'room1' ? room1Messages : room2Messages;
        socket.emit('load_history', history); 
    });

    socket.on('send_message', (data) => {
        const { room, username, text } = data;
        const msg = { username, text };
        if (room === 'room1') {
            room1Messages.push(msg);
            if (room1Messages.length > 4) room1Messages.shift();
        } else if (room === 'room2') {
            room2Messages.push(msg);
            if (room2Messages.length > 4) room2Messages.shift();
        }
        io.to(room).emit('receive_message', msg);
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});