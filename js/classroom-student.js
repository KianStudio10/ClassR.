document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // CLASSR - STUDENT CLASSROOM
    // =========================================

    const state = {
        permissionGranted: false,
        micEnabled: false,
        cameraEnabled: false,
        handRaised: false,
        chatOpen: true,
        mediaStream: null
    };

    const elements = {
        micBtn: document.getElementById("micBtn"),
        cameraBtn: document.getElementById("cameraBtn"),
        handBtn: document.getElementById("handBtn"),
        leaveBtn: document.getElementById("leaveBtn"),

        chatSection: document.getElementById("chatSection"),
        closeChatBtn: document.getElementById("closeChatBtn"),

        messageForm: document.getElementById("messageForm"),
        messageInput: document.getElementById("messageInput"),
        messages: document.getElementById("messages")
    };

    // =========================================
    // SYSTEM MESSAGE
    // =========================================

    function systemMessage(text) {

        if (!elements.messages) return;

        const message = document.createElement("div");

        message.className = "system-message";
        message.textContent = text;

        elements.messages.appendChild(message);

        elements.messages.scrollTop =
            elements.messages.scrollHeight;
    }

    // =========================================
    // BUTTON STATE
    // =========================================

    function updateMediaButtons() {

        const mic = elements.micBtn;
        const camera = elements.cameraBtn;

        if (!mic || !camera) return;

        mic.disabled = !state.permissionGranted;
        camera.disabled = !state.permissionGranted;

        mic.classList.toggle(
            "disabled",
            !state.permissionGranted || !state.micEnabled
        );

        camera.classList.toggle(
            "disabled",
            !state.permissionGranted || !state.cameraEnabled
        );

        mic.classList.toggle("active", state.micEnabled);
        camera.classList.toggle("active", state.cameraEnabled);

        mic.innerHTML = state.micEnabled
            ? '<i class="fa-solid fa-microphone"></i>'
            : '<i class="fa-solid fa-microphone-slash"></i>';

        camera.innerHTML = state.cameraEnabled
            ? '<i class="fa-solid fa-video"></i>'
            : '<i class="fa-solid fa-video-slash"></i>';

        mic.title = state.permissionGranted
            ? "میکروفون"
            : "منتظر تأیید معلم";

        camera.title = state.permissionGranted
            ? "دوربین"
            : "منتظر تأیید معلم";
    }

    // =========================================
    // TEACHER PERMISSION
    // =========================================

    function requestTeacherPermission() {

        if (state.permissionGranted) {
            systemMessage("معلم قبلاً اجازه دسترسی را صادر کرده است.");
            return;
        }

        if (state.handRaised) {
            systemMessage("درخواست شما قبلاً ثبت شده است.");
            return;
        }

        state.handRaised = true;

        if (elements.handBtn) {

            elements.handBtn.classList.add("active");

            elements.handBtn.innerHTML =
                '<i class="fa-solid fa-hourglass-half"></i>';

        }

        systemMessage("درخواست اجازه صحبت برای معلم ارسال شد.");

        /*
         * اتصال واقعی درخواست به معلم
         * در مرحله پیاده‌سازی ارتباط مشترک کلاس اضافه می‌شود.
         */
    }

    // =========================================
    // APPLY TEACHER APPROVAL
    // =========================================

    function applyTeacherApproval() {

        state.permissionGranted = true;
        state.handRaised = false;

        if (elements.handBtn) {

            elements.handBtn.classList.remove("active");

            elements.handBtn.innerHTML =
                '<i class="fa-solid fa-hand"></i>';

        }

        updateMediaButtons();

        systemMessage("معلم درخواست شما را تأیید کرد.");

    }

    // =========================================
    // MICROPHONE
    // =========================================

    async function toggleMicrophone() {

        if (!state.permissionGranted) {
            systemMessage("برای فعال‌کردن میکروفون باید معلم اجازه دهد.");
            return;
        }

        if (!state.mediaStream) {

            try {

                state.mediaStream =
                    await navigator.mediaDevices.getUserMedia({
                        audio: true,
                        video: false
                    });

            } catch (error) {

                systemMessage("دسترسی به میکروفون ممکن نشد.");
                return;

            }

        }

        const audioTracks = state.mediaStream.getAudioTracks();

        if (audioTracks.length === 0) {
            systemMessage("میکروفون در دسترس نیست.");
            return;
        }

        state.micEnabled = !state.micEnabled;

        audioTracks.forEach(track => {
            track.enabled = state.micEnabled;
        });

        updateMediaButtons();

        systemMessage(
            state.micEnabled
                ? "میکروفون روشن شد."
                : "میکروفون خاموش شد."
        );

    }

    // =========================================
    // CAMERA
    // =========================================

    async function toggleCamera() {

        if (!state.permissionGranted) {
            systemMessage("برای فعال‌کردن دوربین باید معلم اجازه دهد.");
            return;
        }

        if (!state.mediaStream) {

            try {

                state.mediaStream =
                    await navigator.mediaDevices.getUserMedia({
                        audio: false,
                        video: true
                    });

            } catch (error) {

                systemMessage("دسترسی به دوربین ممکن نشد.");
                return;

            }

        }

        const videoTracks = state.mediaStream.getVideoTracks();

        if (videoTracks.length === 0) {
            systemMessage("دوربین در دسترس نیست.");
            return;
        }

        state.cameraEnabled = !state.cameraEnabled;

        videoTracks.forEach(track => {
            track.enabled = state.cameraEnabled;
        });

        updateMediaButtons();

        systemMessage(
            state.cameraEnabled
                ? "دوربین روشن شد."
                : "دوربین خاموش شد."
        );

    }

    // =========================================
    // HAND BUTTON
    // =========================================

    if (elements.handBtn) {

        elements.handBtn.addEventListener("click", () => {

            requestTeacherPermission();

        });

    }

    // =========================================
    // MEDIA BUTTON EVENTS
    // =========================================

    if (elements.micBtn) {

        elements.micBtn.addEventListener("click", () => {

            toggleMicrophone();

        });

    }

    if (elements.cameraBtn) {

        elements.cameraBtn.addEventListener("click", () => {

            toggleCamera();

        });

    }

    // =========================================
    // CHAT
    // =========================================

    if (
        elements.messageForm &&
        elements.messageInput &&
        elements.messages
    ) {

        elements.messageForm.addEventListener("submit", event => {

            event.preventDefault();

            const text = elements.messageInput.value.trim();

            if (!text) return;

            const message = document.createElement("div");

            message.className = "chat-message";

            const username = document.createElement("strong");
            username.textContent = "شما";

            const content = document.createElement("p");
            content.textContent = text;

            const time = document.createElement("small");

            time.textContent =
                new Date().toLocaleTimeString("fa-IR", {
                    hour: "2-digit",
                    minute: "2-digit"
                });

            message.append(username, content, time);

            elements.messages.appendChild(message);

            elements.messageInput.value = "";

            elements.messages.scrollTop =
                elements.messages.scrollHeight;

        });

    }

    // =========================================
    // CHAT VISIBILITY
    // =========================================

    if (elements.closeChatBtn && elements.chatSection) {

        elements.closeChatBtn.addEventListener("click", () => {

            state.chatOpen = !state.chatOpen;

            const messages =
                elements.chatSection.querySelector(".messages");

            const form =
                elements.chatSection.querySelector(".message-form");

            if (messages) {
                messages.style.display =
                    state.chatOpen ? "flex" : "none";
            }

            if (form) {
                form.style.display =
                    state.chatOpen ? "flex" : "none";
            }

            elements.closeChatBtn.innerHTML = state.chatOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-comments"></i>';

        });

    }

    // =========================================
    // LEAVE CLASS
    // =========================================

    function stopMedia() {

        if (state.mediaStream) {

            state.mediaStream.getTracks().forEach(track => {
                track.stop();
            });

            state.mediaStream = null;
        }

        state.micEnabled = false;
        state.cameraEnabled = false;
    }

    if (elements.leaveBtn) {

        elements.leaveBtn.addEventListener("click", () => {

            const confirmed = confirm(
                "آیا مطمئن هستید که می‌خواهید از کلاس خارج شوید؟"
            );

            if (!confirmed) return;

            stopMedia();

            window.location.href = "student.html";

        });

    }

    // =========================================
    // INITIALIZATION
    // =========================================

    updateMediaButtons();

    systemMessage("میکروفون و دوربین تا تأیید معلم قفل هستند.");

    // =========================================
    // TEST MODE
    // =========================================

    /*
     * فقط برای آزمایش رابط کاربری:
     * در Console مرورگر بنویس:
     *
     * ClassRStudentTest.approve()
     *
     * این دستور فقط روی همین مرورگر اثر دارد
     * و تأیید واقعی معلم محسوب نمی‌شود.
     */

    window.ClassRStudentTest = {
        approve: applyTeacherApproval
    };

});