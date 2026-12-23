socket.on("send_message_room", (receiver, msg)=>{
    var container = document.getElementById("roomContainerMsg");
    var divType = document.getElementById(receiver + "_typingID");
    
    if(container){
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

let join_count = 0;
socket.on("join_room_status", (status)=>{
    div_popUp(status);

    if(status === "Room no longer exists."){
        deleteCookie("roomToken");
        setTimeout(() => {
            window.location.href = "/Welcome/Home/" + global_sender;
        }, 800);
    }
});

socket.on("join_room", (user)=>{
    join_count++;

    var body = document.body;
    var divWrapper = document.createElement("div");
    divWrapper.setAttribute("class", "room-status-popup");
    divWrapper.setAttribute("id", "divPopUp_" + join_count);
    body.appendChild(divWrapper);

    var statusIcon = document.createElement("span");
    statusIcon.setAttribute("aria-hidden", "true");
    statusIcon.textContent = "✓";
    divWrapper.appendChild(statusIcon);

    var content = document.createElement("p");
    content.appendChild(document.createTextNode(`${user} joined the room.`));
    divWrapper.appendChild(content);

    setTimeout(() => {
        divWrapper.classList.add("is-leaving");
        divWrapper.addEventListener("animationend", () => divWrapper.remove(), { once: true });
    }, 3000);
});

socket.on("remove_room", (roomName)=>{
    if(typeof global_roomName !== "undefined" && global_roomName != roomName){
        return;
    }

    div_popUp("Room no longer exists.");
    deleteCookie("roomToken");

    setTimeout(() => {
        window.location.href = "/Welcome/Home/" + global_sender;
    }, 800);
});

socket.on("room_members", (roomName, members)=>{
    if(typeof global_roomName !== "undefined" && global_roomName != roomName){
        return;
    }

    var count = document.getElementById("roomMemberCount");
    var list = document.getElementById("roomMembersList");

    if(count){
        count.textContent = members.length;
    }

    if(list){
        list.innerHTML = "";

        members.forEach((member)=>{
            var item = document.createElement("div");
            item.className = "room-member";

            var status = document.createElement("span");
            status.className = "room-member-status";
            status.setAttribute("aria-hidden", "true");

            var name = document.createElement("strong");
            name.textContent = member;

            item.appendChild(status);
            item.appendChild(name);
            list.appendChild(item);
        });
    }
});
