const $ = (id) => document.getElementById(id);

const peopleList = $("peopleList");
const peopleCount = $("peopleCount");
const requestList = $("requestList");
const requestCount = $("requestCount");
const messages = $("messages");

let microphoneStream = null;
let cameraStream = null;
let screenStream = null;

let microphoneEnabled = false;
let cameraEnabled = false;
let chatOpen = true;

const students = new Map();
const requests = new Map();

const room = "classr-room";
const channel = "BroadcastChannel" in window
    ? new BroadcastChannel(room)
    : null;

function sendMessage(data) {
    if (channel) {
        channel.postMessage(data);
    }
}

function updatePeople() {
    peopleCount.textContent = students.size;

    if (students.size === 0) {
        peopleList.innerHTML =
            '<div class="empty-state">هنوز دانش‌آموزی وارد نشده است.</div>';
        return;
    }

    peopleList.innerHTML = "";

    students.forEach((student, id) => {
        const item = document.createElement("div");
        item.className = "person";

        const name = document.createElement("span");
        name.textContent = student.name;

        const role = document.createElement("small");
        role.textContent = "دانش‌آموز";

        item.append(name, role);
        peopleList.appendChild(item);
    });
}

function updateRequests() {
    requestCount.textContent = requests.size;

    if (requests.size === 0) {
        requestList.innerHTML =
            '<div class="empty-state">درخواستی وجود ندارد.</div>';
        return;
    }

    requestList.innerHTML = "";

    requests.forEach((request, id) => {
        const item = document.createElement("div");
        item.className = "request-item";

        const title = document.createElement("p");
        title.textContent = `${request.name} درخواست دسترسی ${request.type === "camera" ? "دوربین" : "میکروفون"} دارد.`;

        const actions = document.createElement("div");
        actions.className = "request-actions";

        const approve = document.createElement("button");
        approve.className = "approve-btn";
        approve.textContent = "تأیید";

        const reject = document.createElement("button");
        reject.className = "reject-btn";
        reject.textContent = "رد";

        approve.addEventListener("click", () => {
            sendMessage({
                type: "permission-response",
                studentId: id,
                permission: request.type,
                approved: true
            });

            requests.delete(id);
            updateRequests();
        });

        reject.addEventListener("click", () => {
            sendMessage({
                type: "permission-response",
                studentId: id,
                permission: request.type,
                approved: false
            });

            requests.delete(id);
            updateRequests();
        });

        actions.append(approve, reject);
        item.append(title, actions);
        requestList.appendChild(item);
    });
}

if (channel) {
    channel.onmessage = (event) => {
        const data = event.data;

        if (!data || !data.type) return;

        if (data.type === "student-join") {
            students.set(data.studentId, {
                name: data.name || "دانش‌آموز"
            });

            updatePeople();
        }

        if (data.type === "permission-request") {
            requests.set(data.studentId, {
                name: data.name || "دانش‌آموز",
                type: data.permission
            });

            updateRequests();
        }

        if (data.type === "student-leave") {
            students.delete(data.studentId);
            requests.delete(data.studentId);

            updatePeople();
            updateRequests();
        }
    };
}

function addMessage(name, text) {
    const message = document.createElement("div");
    message.className = "message";

    const sender = document.createElement("strong");
    sender.textContent = name;

    const content = document.createElement("span");
    content.textContent = text;

    message.append(sender, content);
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

$("messageForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const input = $("messageInput");
    const text = input.value.trim();

    if (!text || !chatOpen) return;

    addMessage("معلم", text);

    sendMessage({
        type: "chat-message",
        name: "معلم",
        text
    });

    input.value = "";
});

$("closeChatBtn").addEventListener("click", () => {
    chatOpen = false;
    $("chatSection").style.display = "none";

    sendMessage({
        type: "chat-state",
        open: false
    });
});

$("chatBtn").addEventListener("click", () => {
    chatOpen = true;
    $("chatSection").style.display = "flex";

    sendMessage({
        type: "chat-state",
        open: true
    });
});

async function toggleMicrophone() {
    try {
        if (!microphoneEnabled) {
            microphoneStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            microphoneEnabled = true;
        } else {
            microphoneStream?.getTracks().forEach(track => track.stop());
            microphoneStream = null;
            microphoneEnabled = false;
        }

        $("micBtn").classList.toggle("active", microphoneEnabled);
        $("teacherMicStatus").textContent =
            microphoneEnabled ? "میکروفون روشن" : "میکروفون خاموش";

    } catch (error) {
        alert("دسترسی به میکروفون امکان‌پذیر نیست.");
        console.error(error);
    }
}

async function toggleCamera() {
    try {
        if (!cameraEnabled) {
            cameraStream = await navigator.mediaDevices.getUserMedia({
                video: true
            });

            $("teacherPreview").srcObject = cameraStream;
            $("teacherPreview").style.display = "block";
            $("teacherPlaceholder").style.display = "none";

            cameraEnabled = true;
        } else {
            cameraStream?.getTracks().forEach(track => track.stop());
            cameraStream = null;

            $("teacherPreview").srcObject = null;
            $("teacherPreview").style.display = "none";
            $("teacherPlaceholder").style.display = "flex";

            cameraEnabled = false;
        }

        $("cameraBtn").classList.toggle("active", cameraEnabled);

        $("teacherCameraStatus").textContent =
            cameraEnabled ? "دوربین روشن" : "دوربین خاموش";

    } catch (error) {
        alert("دسترسی به دوربین امکان‌پذیر نیست.");
        console.error(error);
    }
}

$("micBtn").addEventListener("click", toggleMicrophone);
$("cameraBtn").addEventListener("click", toggleCamera);

$("shareScreenBtn").addEventListener("click", async () => {
    try {
        screenStream = await navigator.mediaDevices.getDisplayMedia({
            video: true
        });

        const video = document.createElement("video");
        video.srcObject = screenStream;
        video.autoplay = true;
        video.muted = true;
        video.playsInline = true;

        video.style.width = "100%";
        video.style.height = "100%";
        video.style.objectFit = "contain";

        const presentation = $("presentation");
        presentation.innerHTML = "";
        presentation.appendChild(video);

        screenStream.getVideoTracks()[0].addEventListener("ended", () => {
            presentation.innerHTML = `
                <div class="presentation-content">
                    <div class="presentation-icon">▣</div>
                    <h2>صفحه تدریس</h2>
                    <p>اشتراک‌گذاری صفحه پایان یافت.</p>
                </div>
            `;
            screenStream = null;
        });

    } catch (error) {
        console.error(error);
    }
});

$("fileBtn").addEventListener("click", () => {
    $("fileInput").click();
});

$("fileInput").addEventListener("change", () => {
    const file = $("fileInput").files[0];

    if (file) {
        alert(`فایل انتخاب شد: ${file.name}\nفعلاً فقط انتخاب فایل فعال است.`);
    }
});

$("leaveBtn").addEventListener("click", () => {
    const confirmLeave = confirm("از کلاس خارج می‌شوید؟");

    if (!confirmLeave) return;

    stopAllMedia();
    window.location.href = "teacher.html";
});

function stopAllMedia() {
    [microphoneStream, cameraStream, screenStream].forEach(stream => {
        stream?.getTracks().forEach(track => track.stop());
    });

    microphoneStream = null;
    cameraStream = null;
    screenStream = null;
}

window.addEventListener("beforeunload", stopAllMedia);

if (!navigator.mediaDevices) {
    $("connectionStatus").textContent = "مرورگر از امکانات رسانه‌ای پشتیبانی نمی‌کند.";
} else {
    $("connectionStatus").textContent = "رابط کلاس آماده است.";
}