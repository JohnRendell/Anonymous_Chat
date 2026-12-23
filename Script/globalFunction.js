let divPopUpCount = 0;

function applyTheme(theme) {
    var selectedTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", selectedTheme);

    document.querySelectorAll("[data-theme-toggle]").forEach(function(button) {
        button.textContent = selectedTheme === "dark" ? "☀" : "☾";
        button.setAttribute("aria-label", selectedTheme === "dark" ? "Use light theme" : "Use dark theme");
        button.title = selectedTheme === "dark" ? "Use light theme" : "Use dark theme";
    });
}

function toggleTheme() {
    var currentTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    var nextTheme = currentTheme === "dark" ? "light" : "dark";
    localStorage.setItem("anonymous-chat-theme", nextTheme);
    applyTheme(nextTheme);
}

applyTheme(localStorage.getItem("anonymous-chat-theme") || "light");

function textCounter(inputID, counterID, maxInputLength){
    var input = document.getElementById(inputID).value;
    document.getElementById(counterID).innerText = input.length + "/" + maxInputLength;
}

function reloadPage(socket, nickname){
    socket.emit("pageRefresh", nickname);
}

function div_popUp(text, heading){
    var normalizedText = String(text || "").toLowerCase();
    var popupHeading = heading || "Please check";

    if(normalizedText.includes("nickname")){
        popupHeading = "Check your nickname";
    }
    else if(normalizedText.includes("room code")){
        popupHeading = "Check room code";
    }
    else if(normalizedText.includes("room name")){
        popupHeading = "Check room name";
    }
    else if(normalizedText.includes("room") || normalizedText.includes("room count")){
        popupHeading = "Check room details";
    }

    var popup = document.createElement("div");
    popup.className = "warning-popup";
    popup.id = "divPopUp_" + divPopUpCount;
    popup.setAttribute("role", "alert");
    popup.setAttribute("aria-live", "assertive");

    var icon = document.createElement("div");
    icon.className = "warning-popup-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "!";

    var copy = document.createElement("div");
    copy.className = "warning-popup-copy";

    var title = document.createElement("strong");
    title.textContent = popupHeading;

    var content = document.createElement("p");
    content.textContent = text;

    var close = document.createElement("button");
    close.className = "warning-popup-close";
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss warning");
    close.textContent = "×";
    close.addEventListener("click", () => dismissPopup(popup));

    copy.appendChild(title);
    copy.appendChild(content);
    popup.appendChild(icon);
    popup.appendChild(copy);
    popup.appendChild(close);
    document.body.appendChild(popup);

    setTimeout(() => dismissPopup(popup), 3000);
}

function dismissPopup(popup) {
    if (!popup || popup.classList.contains("is-leaving")) {
        return;
    }

    popup.classList.add("is-leaving");
    popup.addEventListener("animationend", () => popup.remove(), { once: true });
}

//while typing
function whileTyping(containerID, inputID){
    var divType = document.getElementById(inputID);

    if(divType){
        socket.emit("while_typing", containerID, global_sender, divType.value.length);
    }
}

//cookie stuff
async function deleteCookie(cookieType) {
    try{
        const clearCookie = await fetch("/cookieStatus/deleteCookie", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ cookieType: cookieType })
        });

        const clearCookie_data = await clearCookie.json();

        if(clearCookie_data.message !== "success"){
            alert("Deleting cookie failed");
        }
    }
    catch(err){
        console.log(err);
    }
}

async function getCookie(cookieType) {
    try{
        const readCookie = await fetch("/cookieStatus/getCookie", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ cookieType: cookieType })
        });

        const readCookie_data = await readCookie.json();

        if(readCookie_data.message === "success"){
            let readCookieText = readCookie_data.data;
            return readCookieText;
        }
    }
    catch(err){
        console.log(err);
    }
}

async function hasCookie(cookieType){
    try{
        let text = await getCookie(cookieType);

        if(text === "No Cookie"){
            socket.emit("user_logout", socket.id, "index_page");
        }
        else{
            window.location.href = "/Welcome/Home/" + text;
        }
    }
    catch(err){
        console.log(err);
    }
}