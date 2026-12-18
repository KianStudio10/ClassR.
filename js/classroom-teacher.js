/* =====================================
   ClassR Teacher Dashboard
   Version: 0.6.0
   KIAN STUDIO
   ===================================== */

const $ = id => document.getElementById(id);

// =====================================
// USER
// =====================================

const currentUser = window.SessionManager?.currentUser();

if (!currentUser || currentUser.role !== "teacher") {
    window.location.replace("login.html");
    throw new Error("Teacher session not found.");
}

// =====================================
// ELEMENTS
// =====================================

const peopleList = $("peopleList");
const peopleCount = $("peopleCount");

const requestList = $("requestList");
const requestCount = $("requestCount");

const messages = $("messages");

const classList = $("classList");
const createClassForm = $("createClassForm");

// =====================================
// MEDIA
// =====================================

let microphoneStream = null;
let cameraStream = null;
let screenStream = null;

let microphoneEnabled = false;
let cameraEnabled = false;

let chatOpen = true;

// =====================================
// STUDENTS
// =====================================

const students = new Map();
const requests = new Map();

// =====================================
// CHANNEL
// =====================================

const room = "classr-room";

const channel = "BroadcastChannel" in window
    ? new BroadcastChannel(room)
    : null;

function sendMessage(data) {

    if (channel) {
        channel.postMessage(data);
    }
}

// =====================================
// CLASS MANAGEMENT
// =====================================

const CLASS_STORAGE_KEY =
    "classr_teacher_classes_" +
    encodeURIComponent(currentUser.username);

let teacherClasses = [];
let activeClassId = null;

function loadClasses() {

    try {

        const saved = localStorage.getItem(CLASS_STORAGE_KEY);

        teacherClasses = saved
            ? JSON.parse(saved)
            : [];

        if (!Array.isArray(teacherClasses)) {
            teacherClasses = [];
        }

    } catch (error) {

        console.error("Class loading error:", error);

        teacherClasses = [];
    }
}

function saveClasses() {

    try {

        localStorage.setItem(
            CLASS_STORAGE_KEY,
            JSON.stringify(teacherClasses)
        );

        return true;

    } catch (error) {

        console.error("Class saving error:", error);

        alert("ذخیره کلاس امکان‌پذیر نیست.");

        return false;
    }
}

function createClass(event) {

    event.preventDefault();

    const name = $("newClassName").value.trim();
    const subject = $("newClassSubject").value;

    if (!name || !subject) {
        alert("لطفاً نام کلاس و درس را وارد کنید.");
        return;
    }

    const newClass = {

        id: crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),

        name,
        subject,

        teacher: currentUser.username,

        createdAt: Date.now()

    };

    teacherClasses.push(newClass);

    if (!saveClasses()) {
        teacherClasses.pop();
        return;
    }

    activeClassId = newClass.id;

    createClassForm.reset();

    renderClasses();
    selectClass(newClass.id);
}

function renderClasses() {

    classList.innerHTML = "";

    if (teacherClasses.length === 0) {

        classList.innerHTML = `
            <div class="class-empty">
                هنوز کلاسی نساخته‌اید.
            </div>
        `;

        return;
    }

    teacherClasses.forEach(item => {

        const card = document.createElement("div");

        card.className = "class-item";

        if (item.id === activeClassId) {
            card.classList.add("active");
        }

        const title = document.createElement("h3");
        title.textContent = item.name;

        const subject = document.createElement("p");
        subject.textContent = "درس: " + item.subject;

        const button = document.createElement("button");
        button.textContent = "ورود به کلاس";

        button.addEventListener("click", () => {
            selectClass(item.id);
        });

        card.append(title, subject, button);

        classList.appendChild(card);
    });
}

function selectClass(id) {

    const selected = teacherClasses.find(
        item => item.id === id
    );

    if (!selected) return;

    activeClassId = selected.id;

    $("activeClassTitle").textContent = selected.name;

    $("activeClassSubject").textContent =
        "درس: " + selected.subject;

    $("classCode").textContent =
        "CR-" + String(selected.id).slice(0, 6).toUpperCase();

    renderClasses();

    sendMessage({
        type: "class-selected",
        classId: selected.id,
        className: selected.name,
        subject: selected.subject
    });
}

createClassForm.addEventListener(
    "submit",
    createClass
);

loadClasses();
renderClasses();

// =====================================
// PEOPLE
// =====================================

function updatePeople() {

    peopleCount.textContent = students.size;

    if (students.size === 0) {

        peopleList.innerHTML = `
            <div class="empty-state">
                هنوز دانش‌آموزی وارد نشده است.
            </div>
        `;

        return;
    }

    peopleList.innerHTML = "";

    students.forEach(student => {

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

// =====================================
// REQUESTS
// =====================================

function updateRequests() {

    requestCount.textContent = requests.size;

    if (requests.size === 0) {

        requestList.innerHTML = `
            <div class="empty-state">
                درخواستی وجود ندارد.
            </div>
        `;

        return;
    }

    requestList.innerHTML = "";

    requests.forEach((request, id) => {

        const item = document.createElement("div");
        item.className = "request-item";

        const title = document.createElement("p");

        title.textContent =
            `${request.name} درخواست دسترسی ${
                request.type === "camera"
                    ? "دوربین"
                    : "میکروفون"
            } دارد.`;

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

// =====================================
// CHANNEL EVENTS
// =====================================

if (channel) {

    channel.onmessage = event => {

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

        if (data.type === "chat-message" && chatOpen) {

            addMessage(
                data.name || "دانش‌آموز",
                data.text || ""
            );
        }

        if (data.type === "chat-state") {

            if (!data.open) {
                chatOpen = false;
                $("chatSection").style.display = "none";
            }
        }
    };
}

// =====================================
// CHAT
// =====================================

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

$("messageForm").addEventListener("submit", event => {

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

// =====================================
// MICROPHONE
// =====================================

async function toggleMicrophone() {

    try {

        if (!microphoneEnabled) {

            microphoneStream =
                await navigator.mediaDevices.getUserMedia({
                    audio: true
                });

            microphoneEnabled = true;

        } else {

            microphoneStream?.getTracks().forEach(
                track => track.stop()
            );

            microphoneStream = null;

            microphoneEnabled = false;
        }

        $("micBtn").classList.toggle(
            "active",
            microphoneEnabled
        );

        $("teacherMicStatus").textContent =
            microphoneEnabled
                ? "میکروفون روشن"
                : "میکروفون خاموش";

    } catch (error) {

        alert("دسترسی به میکروفون امکان‌پذیر نیست.");

        console.error(error);
    }
}

// =====================================
// CAMERA
// =====================================

async function toggleCamera() {

    try {

        if (!cameraEnabled) {

            cameraStream =
                await navigator.mediaDevices.getUserMedia({
                    video: true
                });

            $("teacherPreview").srcObject = cameraStream;

            $("teacherPreview").style.display = "block";

            $("teacherPlaceholder").style.display = "none";

            cameraEnabled = true;

        } else {

            cameraStream?.getTracks().forEach(
                track => track.stop()
            );

            cameraStream = null;

            $("teacherPreview").srcObject = null;

            $("teacherPreview").style.display = "none";

            $("teacherPlaceholder").style.display = "flex";

            cameraEnabled = false;
        }

        $("cameraBtn").classList.toggle(
            "active",
            cameraEnabled
        );

        $("teacherCameraStatus").textContent =
            cameraEnabled
                ? "دوربین روشن"
                : "دوربین خاموش";

    } catch (error) {

        alert("دسترسی به دوربین امکان‌پذیر نیست.");

        console.error(error);
    }
}

$("micBtn").addEventListener(
    "click",
    toggleMicrophone
);

$("cameraBtn").addEventListener(
    "click",
    toggleCamera
);

// =====================================
// SCREEN SHARING
// =====================================

$("shareScreenBtn").addEventListener("click", async () => {

    try {

        screenStream =
            await navigator.mediaDevices.getDisplayMedia({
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

        screenStream.getVideoTracks()[0]
            .addEventListener("ended", () => {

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

// =====================================
// FILE
// =====================================

$("fileBtn").addEventListener("click", () => {
    $("fileInput").click();
});

$("fileInput").addEventListener("change", () => {

    const file = $("fileInput").files[0];

    if (file) {

        alert(
            `فایل انتخاب شد: ${file.name}\nفعلاً فقط انتخاب فایل فعال است.`
        );
    }
});

// =====================================
// STOP MEDIA
// =====================================

function stopAllMedia() {

    [
        microphoneStream,
        cameraStream,
        screenStream
    ].forEach(stream => {

        stream?.getTracks().forEach(
            track => track.stop()
        );

    });

    microphoneStream = null;
    cameraStream = null;
    screenStream = null;

    microphoneEnabled = false;
    cameraEnabled = false;
}

// =====================================
// LEAVE
// =====================================

$("leaveBtn").addEventListener("click", () => {

    const confirmLeave = confirm(
        "از کلاس خارج می‌شوید؟"
    );

    if (!confirmLeave) return;

    stopAllMedia();

    window.location.href = "index.html";
});

window.addEventListener(
    "beforeunload",
    stopAllMedia
);

// =====================================
// STATUS
// =====================================

if (!navigator.mediaDevices) {

    $("connectionStatus").textContent =
        "مرورگر از امکانات رسانه‌ای پشتیبانی نمی‌کند.";

} else {

    $("connectionStatus").textContent =
        "رابط کلاس آماده است.";
}