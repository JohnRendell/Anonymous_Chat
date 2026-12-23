let users = [];
let nickname_list = [];
let room_list = [];
let room_members = [];

function emitRoomMembers(server, roomName){
    const members = room_members
        .filter(member => member.room == roomName)
        .map(member => member.user);

    server.to(roomName).emit("room_members", roomName, members);
}

module.exports = (server)=>{
    server.on("connection", (socket)=>{
        console.log("socket connected: " + socket.id);;

        socket.on("disconnect", ()=>{
            const memberRooms = room_members
                .filter(member => member.socketID == socket.id)
                .map(member => member.room);

            const disconnectedUsers = users
                .filter(user => user.socketID == socket.id)
                .map(user => user.user);

            room_members = room_members.filter(member => member.socketID != socket.id);
            users = users.filter(user => user.socketID != socket.id);
            disconnectedUsers.forEach(nickname => {
                const nicknameIndex = nickname_list.indexOf(nickname);
                if(nicknameIndex > -1){
                    nickname_list.splice(nicknameIndex, 1);
                }

                const ownedRooms = room_list
                    .filter(room => room.roomOwner == nickname)
                    .map(room => room.roomName);

                ownedRooms.forEach(roomName => {
                    server.to(roomName).emit("remove_room", roomName);
                    room_list = room_list.filter(room => room.roomName != roomName);
                    room_members = room_members.filter(member => member.room != roomName);
                    server.to(roomName).emit("room_members", roomName, []);
                });
            });

            memberRooms.forEach(roomName => emitRoomMembers(server, roomName));
            server.emit("list_users", users.map(user=>({
                username: user.user,
                socketID: user.socketID
            })));
        });

        //for reloading page
        socket.on("pageRefresh", (nickname)=>{
            const data = { user: nickname, socketID: socket.id };

            users.forEach(user => {
                if(nickname == user.user){
                    user.socketID = socket.id;
                }
            });

            if(!nickname_list.includes(nickname)){
                nickname_list.push(nickname);
                users.push(data);
            }
        });

        //for listing active users
        socket.on("list_users", ()=>{
            let activeUsers = users.map(user=>({
                username: user.user,
                socketID: user.socketID
            }));

            server.emit("list_users", activeUsers);
        });

        //for user logout
        socket.on("user_logout", (id, type)=>{
            const findID = users.findIndex(user => user.socketID == id);

            if(findID > -1){
                const nickname = users[findID].user;
                const nickname_index = nickname_list.indexOf(nickname);
                const memberRooms = room_members
                    .filter(member => member.socketID == id)
                    .map(member => member.room);
                const ownedRooms = room_list
                    .filter(room => room.roomOwner == nickname)
                    .map(room => room.roomName);

                if (nickname_index > -1) {
                    nickname_list.splice(nickname_index, 1);
                }
                users.splice(findID, 1);
                room_members = room_members.filter(member => member.socketID != id);
                memberRooms.forEach(roomName => emitRoomMembers(server, roomName));

                ownedRooms.forEach(roomName => {
                    server.to(roomName).emit("remove_room", roomName);
                    room_list = room_list.filter(room => room.roomName != roomName);
                    room_members = room_members.filter(member => member.room != roomName);
                    server.to(roomName).emit("room_members", roomName, []);
                });

                server.emit("list_users", users.map(user=>({
                    username: user.user,
                    socketID: user.socketID
                })));
            }
            
            if(type === "welcomePage"){
                socket.emit("user_logout");
            }
        });

        socket.on("user_leave", (user)=>{
            const memberRooms = room_members
                .filter(member => member.socketID == socket.id)
                .map(member => member.room);

            room_members = room_members.filter(member =>
                !(member.socketID == socket.id && member.user == user)
            );

            memberRooms.forEach(roomName => {
                socket.leave(roomName);
                emitRoomMembers(server, roomName);
            });
            socket.broadcast.emit("user_leave", user);
        })

        //validate nickname
        socket.on("registerNickname", (nickname)=>{
            const data = { user: nickname, socketID: socket.id };
            let status = "";
            
            if(nickname_list.includes(nickname)){
                status = nickname + " already Taken";
            }
            else{
                status = "success";
                nickname_list.push(nickname);
                users.push(data);
            }
            socket.emit("registerNickname", nickname, status);
        });

        //while typing
        socket.on("while_typing", (containerID, sender, inputLength)=>{
            socket.broadcast.emit("while_typing", containerID, sender, inputLength);
        });

        //sending global messages
        socket.on("globalMessages", (user, msg)=>{
            socket.broadcast.emit("globalMessages", user, msg);
        });

        //sending private messages
        socket.on("privateMessages", (sender, receiver, msg)=>{
            const userIndex = users.findIndex(user => user.user == receiver);

            if(userIndex > -1){
                let socketID = users[userIndex].socketID;

                socket.to(socketID).emit("privateMessages", sender, msg);
            }
        });

        //when searching for users
        socket.on("findingUser", (query)=>{
            let status = "";
            let findUserIndex = users.findIndex(user => user.user === query);

            if(findUserIndex > -1){
                status = "found";
            }
            else{
                status = query + " does not exist";
            }
            socket.emit("findingUser", query, status);
        });

        //when searching for rooms
        socket.on("findingRoom", (query)=>{
            let status = "";
            let findUserIndex = room_list.findIndex(room => room.roomName === query);

            if(findUserIndex > -1){
                status = "found";
            }
            else{
                status = query + " does not exist";
            }
            socket.emit("findingRoom", query, status);
        });

        //when making room
        socket.on("create_room", (roomData)=>{
            if(!roomData || typeof roomData.roomName !== "string" ||
               roomData.roomName.trim().length < 4 ||
               roomData.roomName.length > 20 ||
               isNaN(parseInt(roomData.max)) ||
               parseInt(roomData.max) < 5 ||
               parseInt(roomData.max) > 20 ||
               (roomData.type == "private" &&
                (typeof roomData.roomCode !== "string" || roomData.roomCode.length != 5))){
                socket.emit("create_room", "Invalid room details.");
                return;
            }

            const checkRoom = room_list.findIndex(room => room.roomName == roomData.roomName);
            let status = "";

            if(checkRoom > -1){
                status = roomData.roomName + " is already exist.";
            }
            else{
                status = "success";
                room_list.push(roomData);
            }

            socket.emit("create_room", status, roomData);
            if(status === "success"){
                socket.emit("room_created", roomData);
            }
            console.table(room_list);
        });

        socket.on("leave_room", (roomName, roomOwner)=>{
            const roomIndex = room_list.findIndex(room => room.roomName == roomName);
            const room = roomIndex > -1 ? room_list[roomIndex] : null;
            const isOwner = room && room.roomOwner == roomOwner;

            if(isOwner){
                server.to(roomName).emit("remove_room", roomName);
                socket.leave(roomName);
                room_list.splice(roomIndex, 1);
                room_members = room_members.filter(member => member.room != roomName);
                server.to(roomName).emit("room_members", roomName, []);
            }

            room_members = room_members.filter(member =>
                !(member.room == roomName && member.socketID == socket.id)
            );
            socket.leave(roomName);
            emitRoomMembers(server, roomName);
        });

        //displaying rooms
        socket.on("displayRoom", ()=>{
            let room_displayList = room_list.map(room=>({
                roomOwner: room.roomOwner,
                roomName: room.roomName,
                roomType: room.type,
                roomMax: room.max,
                roomCode: room.roomCode
            }));
            server.emit("displayRoom", room_displayList);
        });

        //joining players on a room
        socket.on("join_room", (room, user, roomCode)=>{
            const roomData = room_list.find(item => item.roomName == room);

            if(!roomData){
                socket.emit("join_room_status", "Room no longer exists.");
                return;
            }

            if(roomData.type == "private" && roomData.roomCode != roomCode){
                socket.emit("join_room_status", "Wrong room code");
                return;
            }

            const memberCount = room_members.filter(member => member.room == room).length;
            const alreadyJoined = room_members.find(member =>
                member.room == room && member.socketID == socket.id
            );

            if(!alreadyJoined && memberCount >= parseInt(roomData.max)){
                socket.emit("join_room_status", "Room is full.");
                return;
            }

            socket.join(room);

            const existingMember = room_members.find(member =>
                member.room == room && member.socketID == socket.id
            );

            if(!existingMember){
                room_members.push({ room: room, user: user, socketID: socket.id });
            }

            socket.to(room).emit("join_room", user);
            emitRoomMembers(server, room);
            const members = room_members
                .filter(member => member.room == room)
                .map(member => member.user);
            socket.emit("room_members", room, members);
        });

        //sending messages on a room
        socket.on("send_message_room", (room, sender, msg)=>{
            socket.to(room).emit("send_message_room", sender, msg);
        })
    });
}