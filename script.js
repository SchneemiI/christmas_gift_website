const tree = document.getElementById("tree");
const cancel_button = document.getElementById("cancel_button");
const hang_button = document.getElementById("hang_button");
const count = document.getElementById("count");
const hint = document.getElementById("hint");


const write_box = document.getElementById("writeBox");
const form = document.getElementById("form");
const name_input = document.getElementById("name_input");
const message_input = document.getElementById("message_input");
const form_cancel = document.getElementById("form_cancel");
const submit_button = form.querySelector('button[type="submit"]');


const read_box = document.getElementById("readBox");
const read_gift = document.getElementById("readGift");
const read_message = document.getElementById("readMessage");
const read_name = document.getElementById("readName");
const close_button = document.getElementById("close_button");


let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;


const giftImages = [
    "yellow_present.png",
    "red_present.png",
    "blue_present.png",
    "green_present.png"
];


const oldImages = {
    "gift1.png": "yellow_present.png",
    "gift2.png": "red_present.png",
    "gift3.png": "blue_present.png",
    "gift4.png": "green_present.png"
};


function showGift(gift) {

    if (!gift) return;

    const picture = oldImages[gift.picture] || gift.picture;

    if (!giftImages.includes(picture)) return;

    if (!Number.isFinite(gift.x) || !Number.isFinite(gift.y)) {
        return;
    }

    if (gift.x < 0 || gift.x > 100 ||
        gift.y < 0 || gift.y > 100) {
        return;
    }

    const image = document.createElement("img");

    image.src = picture;
    image.alt = "Gift";
    image.className = "gift";

    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";


    image.addEventListener("click", function (event) {

        if (placing) return;

        event.stopPropagation();

        read_gift.src = picture;
        read_message.textContent = gift.message;
        read_name.textContent = "from " + gift.name;

        read_box.showModal();
    });

    tree.appendChild(image);

    giftCount++;

    count.textContent = "gifts: " + giftCount;
}


const config = {
    apiKey: "AIzaSyD8Eph18x-5uM7d3Sjk2tm8SypJp5x_Vj4",
    authDomain: "christmastre-9af63.firebaseapp.com",
    databaseURL: "https://christmastre-9af63-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "christmastre-9af63"
};
const statusLine = document.getElementById("status");
const note = form.querySelector(".note");
const storageKey = "christmas-tree-gifts-v1";
let notebook = null;

function loadingFailed(error) {
    console.error("Could not load gifts", error);
    statusLine.hidden = false;
    statusLine.textContent = "Could not load gift. Check your storage or Firebase settings.";
    hang_button.disabled = true;
}

function localGifts() {
    const gifts = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(gifts)) throw new Error("Invalid gift list");
    return gifts;
}

try {
    if (config) {
        firebase.initializeApp(config);
        notebook = firebase.database().ref("gifts");
        notebook.on("value", snapshot => {
            tree.querySelectorAll(".gift").forEach(image => image.remove());
            giftCount = 0;
            count.textContent = "gifts: 0";
            snapshot.forEach(child => showGift(child.val()));
        }, loadingFailed);
    } else {
        statusLine.hidden = false;
        statusLine.textContent = note.textContent = "Gift are saved only in this browser.";
        localGifts().forEach(showGift);
    }
} catch (error) {
    loadingFailed(error);
}

async function saveGift(gift) {
    if (notebook) {
        await notebook.push(gift);
    } else {
        const gifts = localGifts();
        gifts.push(gift);
        localStorage.setItem(storageKey, JSON.stringify(gifts));
        showGift(gift);
    }
}
hang_button.addEventListener("click", function () {

    placing = true;

    tree.classList.add("placing");

    hint.hidden = false;
    hang_button.hidden = true;
    cancel_button.hidden = false;
});


function stopPlacing() {

    placing = false;

    tree.classList.remove("placing");

    hint.hidden = true;
    hang_button.hidden = false;
    cancel_button.hidden = true;
}

cancel_button.addEventListener("click", stopPlacing);


tree.addEventListener("click", function (event) {

    if (!placing || !tree.clientHeight) return;

    const box = tree.getBoundingClientRect();

    tapX = (event.clientX - box.left) / box.width * 100;
    tapY = (event.clientY - box.top) / box.height * 100;

    stopPlacing();

    write_box.showModal();
});


form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (submit_button.disabled) return;

    const picture = form.querySelector(
        "input[name='gift']:checked"
    ).value;

    const name = name_input.value.trim();
    const message = message_input.value.trim();

    if (name === "" || message === "") {
        alert("Please enter a name and a message!");
        return;
    }

    submit_button.disabled = true;
    submit_button.textContent = "sending...";

    try {

        await saveGift({
            name: name,
            message: message,
            picture: picture,
            x: tapX,
            y: tapY
        });

        message_input.value = "";

        write_box.close();

    } catch (error) {

        console.error("Gift saving error:", error);

        alert("Could not save your gift!");

    } finally {

        submit_button.disabled = false;
        submit_button.textContent = "give gift";
    }
});


form_cancel.addEventListener("click", function () {

    write_box.close();
});


close_button.addEventListener("click", function () {

    read_box.close();
});

