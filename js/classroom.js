document.addEventListener("DOMContentLoaded", () => {

    // تغییر تب‌های پنل
    const tabs = document.querySelectorAll(".panel-tab");
    const panels = document.querySelectorAll(".panel-content");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(item => item.classList.remove("active"));
            panels.forEach(panel => panel.classList.remove("active"));

            tab.classList.add("active");

            const target = document.getElementById(tab.dataset.panel);

            if (target) {
                target.classList.add("active");
            }
        });
    });


    // روشن و خاموش کردن ظاهری میکروفون و دوربین
    function toggleButton(id) {
        const button = document.getElementById(id);

        if (!button) return;

        button.addEventListener("click", () => {
            button.classList.toggle("disabled");
        });
    }

    toggleButton("micBtn");
    toggleButton("cameraBtn");


    // دکمه‌های نمایشی
    document.getElementById("shareBtn").addEventListener("click", () => {
        alert("قابلیت اشتراک صفحه در مرحله اتصال رسانه فعال می‌شود.");
    });

    document.getElementById("boardBtn").addEventListener("click", () => {
        alert("تخته سفید در مرحله بعد ساخته می‌شود.");
    });

    document.getElementById("fileBtn").addEventListener("click", () => {
        document.querySelector('[data-panel="files"]').click();
    });


    // درخواست صحبت
    const handBtn = document.getElementById("handBtn");

    handBtn.addEventListener("click", () => {
        handBtn.classList.toggle("active");

        alert(
            handBtn.classList.contains("active")
                ? "درخواست صحبت ثبت شد."
                : "درخواست صحبت لغو شد."
        );
    });


    // چت آزمایشی محلی
    const messageForm = document.getElementById("messageForm");
    const messageInput = document.getElementById("messageInput");
    const messages = document.getElementById("messages");

    messageForm.addEventListener("submit", event => {
        event.preventDefault();

        const text = messageInput.value.trim();

        if (!text) return;

        const message = document.createElement("div");
        message.className = "chat-message";

        const sender = document.createElement("strong");
        sender.textContent = "شما";

        const content = document.createElement("div");
        content.textContent = text;

        message.append(sender, content);
        messages.appendChild(message);

        messageInput.value = "";
        messages.scrollTop = messages.scrollHeight;
    });


    // خروج
    document.getElementById("leaveBtn").addEventListener("click", () => {
        const confirmed = confirm("آیا مطمئن هستید که می‌خواهید از کلاس خارج شوید؟");

        if (confirmed) {
            window.location.href = "dashboard.html";
        }
    });

});