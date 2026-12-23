function sendUserMessage(user){
    var container = document.getElementById(`${user}MessageContents`);
    var messageInput = document.getElementById(`${user}MessageInput`);
    var messageCounter = document.getElementById(`${user}InputMessageCounter`);

    if(container && messageInput && messageCounter && messageInput.value){
        var wrapper = document.createElement("div");
        wrapper.setAttribute("class", "w-full h-auto flex justify-end");
        container.appendChild(wrapper);

        var contentWrapper = document.createElement("div");
        contentWrapper.setAttribute("class", "chat-message chat-message-own");
        wrapper.appendChild(contentWrapper);

        var senderP = document.createElement("h1");
        senderP.setAttribute("class", "chat-message-sender");
        senderP.append(document.createTextNode(global_sender + " (You)"));
        contentWrapper.appendChild(senderP);

        var messageWrapper = document.createElement("div");
        messageWrapper.setAttribute("class", "chat-bubble chat-bubble-own");
        contentWrapper.appendChild(messageWrapper);

        var messageContent = document.createElement("p");
        messageContent.setAttribute("class", "chat-message-text");
        messageContent.append(document.createTextNode(messageInput.value));
        messageWrapper.appendChild(messageContent);

        socket.emit("privateMessages", global_sender, user, messageInput.value);

        messageInput.value = "";
        messageCounter.innerText = 0 + "/300";

        container.scrollTo(0, container.scrollHeight);
    }
}

function activateUserModal(user, id, status){
    var globalModal = document.getElementById(id);
    var clearAlert = document.getElementById(`${user}_alert`);

    if(globalModal){
        globalModal.style.display = status;
    }

    if(clearAlert){
        if(status === "none"){
            clearAlert.innerText = "";
        }
    }
}

function getUserModal(user){
    var userModal = document.getElementById(`${user}MessageModal`);

    if(userModal){
        activateUserModal(user, userModal.id, "flex");
    }
}

function createUserModal(user){
    var body = document.body;
    var userModal = document.getElementById(`${user}MessageModal`);

    if(!userModal){
        var modalBg = document.createElement("div");
        modalBg.setAttribute("class", "chat-modal-overlay hidden");
        modalBg.setAttribute("id", `${user}MessageModal`);
        body.appendChild(modalBg);

        var modalContainer = document.createElement("div");
        modalContainer.setAttribute("class", "chat-modal-card");
        modalBg.appendChild(modalContainer);

        var modalHeader = document.createElement("div");
        modalHeader.setAttribute("class", "chat-modal-header");
        modalContainer.appendChild(modalHeader);

        var modalHeaderCopy = document.createElement("div");
        modalHeader.appendChild(modalHeaderCopy);

        var modalEyebrow = document.createElement("p");
        modalEyebrow.textContent = "Private chat";
        modalHeaderCopy.appendChild(modalEyebrow);

        var modalTitle = document.createElement("h1");
        modalTitle.appendChild(document.createTextNode(`${user} messages`));
        modalHeaderCopy.appendChild(modalTitle);

        var modalCloseButton = document.createElement("button");
        modalCloseButton.setAttribute("type", "button");
        modalCloseButton.setAttribute("class", "chat-modal-close");
        modalCloseButton.setAttribute("aria-label", `Close ${user} messages`);
        modalCloseButton.setAttribute("onclick", `activateUserModal('${user}', '${user}MessageModal', 'none')`);
        modalCloseButton.textContent = "×";
        modalHeader.appendChild(modalCloseButton);

        var modalContentWrapper = document.createElement("div");
        modalContentWrapper.setAttribute("class", "chat-modal-body");
        modalContainer.appendChild(modalContentWrapper);

        var modalContainerMessage = document.createElement("div");
        modalContainerMessage.setAttribute("class", "chat-message-list");
        modalContainerMessage.setAttribute("id", `${user}MessageContents`);
        modalContentWrapper.appendChild(modalContainerMessage);

        var modalInputWrapper = document.createElement("div");
        modalInputWrapper.setAttribute("class", "chat-composer");
        modalContentWrapper.appendChild(modalInputWrapper);

        var modalInput = document.createElement("textarea");
        modalInput.setAttribute("class", "");
        modalInput.setAttribute("id", `${user}MessageInput`)
        modalInput.setAttribute("type", "text");
        modalInput.setAttribute("placeholder", "Type Message...");
        modalInput.setAttribute("maxlength", "300");
        modalInput.setAttribute("oninput", `textCounter('${user}MessageInput', '${user}InputMessageCounter', 300); whileTyping('${global_sender}MessageContents', '${user}MessageInput')`);
        modalInputWrapper.appendChild(modalInput);

        var modalButtonWrapper = document.createElement("div");
        modalButtonWrapper.setAttribute("class", "chat-composer-actions");
        modalInputWrapper.appendChild(modalButtonWrapper);

        var modalSendButton = document.createElement("button");
        modalSendButton.setAttribute("class", "");
        modalSendButton.setAttribute("onclick", `sendUserMessage('${user}')`);
        modalSendButton.appendChild(document.createTextNode("Send"));
        modalButtonWrapper.appendChild(modalSendButton);

        var modalInputCounter = document.createElement("p");
        modalInputCounter.setAttribute("class", "font-roboto text-left text-sm text-black");
        modalInputCounter.setAttribute("id", `${user}InputMessageCounter`);
        modalInputCounter.appendChild(document.createTextNode("0/300"));
        modalButtonWrapper.appendChild(modalInputCounter);
    }
}

//displaying all active users
socket.on("list_users", (activeUsers)=>{
    var container = document.getElementById("stuffContainer");

    if(container){
        activeUsers.forEach(user => {
            if(user.username !== global_sender){
                createUserModal(user.username);
                
                var messageUser = document.getElementById(user.username + "_message");

                if(!messageUser){
                    var wrapper = document.createElement("div");
                    wrapper.setAttribute("class", "message-list-row");
                    wrapper.setAttribute("id", user.username + "_message");
                    wrapper.setAttribute("onclick", `getUserModal('${user.username}')`);
                    container.appendChild(wrapper);

                    var title = document.createElement("p");
                    title.setAttribute("class", "message-list-name");
                    title.appendChild(document.createTextNode(user.username));
                    wrapper.appendChild(title);

                    var alertMsg = document.createElement("p");
                    alertMsg.setAttribute("class", "text-center text-sm text-red-500 font-roboto");
                    alertMsg.setAttribute("id", `${user.username}_alert`);
                    wrapper.appendChild(alertMsg);
                }
            }
        });
    }
});

//when user receive a message
socket.on("privateMessages", (receiver, msg)=>{
    var container = document.getElementById(`${receiver}MessageContents`);
    var divType = document.getElementById(receiver + "_typingID");
    
    if(container){
        var getAlert = document.getElementById(`${receiver}_alert`);

        if(getAlert){
            getAlert.innerText = "New Messages";
        }

        var wrapper = document.createElement("div");
        wrapper.setAttribute("class", "w-full h-auto flex justify-start");
        container.appendChild(wrapper);

        var contentWrapper = document.createElement("div");
        contentWrapper.setAttribute("class", "chat-message chat-message-incoming");
        wrapper.appendChild(contentWrapper);

        var senderP = document.createElement("h1");
        senderP.setAttribute("class", "chat-message-sender");
        senderP.append(document.createTextNode(receiver));
        contentWrapper.appendChild(senderP);

        var messageWrapper = document.createElement("div");
        messageWrapper.setAttribute("class", "chat-bubble chat-bubble-incoming");
        contentWrapper.appendChild(messageWrapper);

        var messageContent = document.createElement("p");
        messageContent.setAttribute("class", "chat-message-text");
        messageContent.append(document.createTextNode(msg));
        messageWrapper.appendChild(messageContent);

        container.scrollTo(0, container.scrollHeight);
    }

    if(divType){
        divType.remove();
    }
});

//when user leave
socket.on("user_leave", (user)=>{
    var messageUser = document.getElementById(user + "_message");

    if(messageUser){
        messageUser.remove();
    }
});

//for searching user
socket.on("findingUser", (query, status)=>{
    var container = document.getElementById("stuffContainer");
    var label = document.getElementById("notFoundLabel");

    if(container && label){
        var containerChild = Array.from(container.children);

        for(let child of containerChild){
            if(query){
                child.style.display = "none";

                if(status == "found"){
                    if(child.id == (query + "_message")){
                        child.style.display = "flex";
                        label.style.display = "hidden";
                    }
                }
                else{
                    label.style.display = "block";
                    label.innerText = status;
                }
            }
            else{
                label.style.display = "none";
                child.style.display = "flex";
            }
        }

        if(query.length == 0){
            label.style.display = "none";
        }
    }
});

//for searching room
socket.on("findingRoom", (query, status)=>{
    var container = document.getElementById("roomContainer");
    var label = document.getElementById("notFoundRoomLabel");

    if(container && label){
        var containerChild = Array.from(container.children);

        for(let child of containerChild){
            if(query){
                child.style.display = "none";

                if(status == "found"){
                    if(child.id == (query + "_room")){
                        child.style.display = "flex";
                        label.style.display = "hidden";
                    }
                }
                else{
                    label.style.display = "block";
                    label.innerText = status;
                }
            }
            else{
                label.style.display = "none";
                child.style.display = "flex";
            }
        }

        if(query.length == 0){
            label.style.display = "none";
        }
    }
});

//for room display
socket.on("displayRoom", (roomList)=>{
    var roomContainer = document.getElementById("roomContainer"); 

    if(roomContainer){
        roomList.forEach(room => {
            let roomOwner = room.roomOwner;
            let roomName = room.roomName;
            let roomType = room.roomType;
            let roomMax = room.roomMax;
            let roomCode = room.roomCode;
            var checkRoom = document.getElementById(roomName + "_room");

            if(!checkRoom){
                var roomWrapper = document.createElement("div");
                roomWrapper.setAttribute("class", "room-list-row");
                roomWrapper.setAttribute("id", roomName + "_room");
                roomContainer.appendChild(roomWrapper);

                var roomInfo = document.createElement("div");
                roomInfo.setAttribute("class", "room-list-info");
                roomWrapper.appendChild(roomInfo);

                var roomLabel = document.createElement("p");
                roomLabel.setAttribute("class", "room-list-name");
                roomLabel.appendChild(document.createTextNode(roomName));
                roomInfo.appendChild(roomLabel);

                var roomMeta = document.createElement("p");
                roomMeta.setAttribute("class", "room-list-meta");
                roomMeta.appendChild(document.createTextNode(`${roomMax} users · ${roomType === "private" ? "Private" : "Public"}`));
                roomInfo.appendChild(roomMeta);

                var joinButton = document.createElement("button");
                joinButton.setAttribute("class", "room-list-action");
                joinButton.setAttribute("onclick", `getRoomData('${roomOwner}', '${roomName}', '${roomType}', '${roomMax}', '${roomCode}')`);
                joinButton.setAttribute("type", "button");
                joinButton.setAttribute("aria-label", `Join ${roomName}`);
                joinButton.setAttribute("title", `Join ${roomName}`);
                joinButton.textContent = roomType === "private" ? "▣" : "↗";
                roomWrapper.appendChild(joinButton);
            }
        });
    }
});

//for removing room
socket.on("remove_room", (roomName)=>{
    var checkRoom = document.getElementById(roomName + "_room");

    if(checkRoom){
        checkRoom.remove();
    }
});

socket.on("create_room", async (status, roomList)=>{
    var validationDiv = document.getElementById("loadingValidate");

    if(validationDiv){
        validationDiv.style.display = "none";
    }

    if(status === "success"){
        socket.emit("displayRoom");

        //clear the inputs
        var roomCodeDiv = document.getElementById("roomCreationPrivateCode");
        var roomName = document.getElementById("roomCreationInput");
        var maxRoomCount = document.getElementById("maxRoomUser");
        var privateRoomType = document.getElementById("privateRoom");
        var publicRoomType = document.getElementById("publicRoom");
        var roomCodeID = document.getElementById("roomCreationCodeInput");
        var roomNameCounter = document.getElementById("roomCreationInputCounter")

        if(roomCodeDiv && roomName && roomNameCounter && maxRoomCount && privateRoomType && publicRoomType && roomCodeID){
            roomName.value = "";
            maxRoomCount.value = "5";
            privateRoomType.checked = false;
            publicRoomType.checked = true;
            roomCodeID.value = "";
            roomCodeDiv.style.display = "none";
            roomNameCounter.innerText = "0/20";
        }
        modalStatus('roomCreationModal', 'none');
    }
    else{
        let text = await getCookie("roomToken");

        if(text === "No Cookie"){
            div_popUp(status);
            divPopUpCount++;
        }
    }
});

socket.on("room_created", (roomData)=>{
    fetch("/cookieStatus/setCookie", {
        method: "POST",
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            data: roomData,
            cookieType: "roomToken"
        })
    })
    .then(response => response.json())
    .then(result => {
        if(result.message === "success"){
            window.location.assign("/Welcome/Room/" + encodeURIComponent(roomData.roomName));
        }
    })
    .catch(err => console.log(err));
});