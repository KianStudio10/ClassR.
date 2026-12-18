/* =====================================
   ClassR Student Dashboard
   Version: 1.0.0
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Check session
    if (!window.SessionManager) {
        window.location.replace("login.html");
        return;
    }

    const session = SessionManager.getSession();

    if (!session) {
        window.location.replace("login.html");
        return;
    }

    if (session.role !== "student") {
        window.location.replace("index.html");
        return;
    }

    // Elements
    const userName = document.getElementById("userName");
    const welcomeName = document.getElementById("welcomeName");
    const userAvatar = document.getElementById("userAvatar");

    const accountUsername = document.getElementById("accountUsername");
    const accountFullName = document.getElementById("accountFullName");

    const logoutBtn = document.getElementById("logoutBtn");

    const joinClassForm = document.getElementById("joinClassForm");
    const classCodeInput = document.getElementById("classCodeInput");
    const joinMessage = document.getElementById("joinMessage");

    const classCount = document.getElementById("classCount");
    const classBadge = document.getElementById("classBadge");
    const classList = document.getElementById("classList");

    // User information
    const firstName = session.firstName || "دانش‌آموز";
    const lastName = session.lastName || "";

    const fullName = `${firstName} ${lastName}`.trim();

    userName.textContent = fullName;
    welcomeName.textContent = firstName;

    userAvatar.textContent = firstName.charAt(0);

    accountUsername.textContent = session.username || "---";
    accountFullName.textContent = fullName;

    // Storage
    const STORAGE_KEY =
        "classr_student_classes_" +
        encodeURIComponent(session.username);

    function getClasses() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    function saveClasses(classes) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(classes)
        );
    }

    // Render classes
    function renderClasses() {

        const classes = getClasses();

        classCount.textContent = classes.length;
        classBadge.textContent = `${classes.length} کلاس`;

        if (classes.length === 0) {

            classList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">▦</div>
                    <strong>هنوز کلاسی نداری</strong>
                    <p>
                        پس از عضویت در کلاس،
                        اطلاعات آن اینجا نمایش داده می‌شود.
                    </p>
                </div>
            `;

            return;
        }

        classList.innerHTML = "";

        classes.forEach(item => {

            const card = document.createElement("div");

            card.className = "student-class-card";

            const title = document.createElement("strong");
            title.textContent = item.name || "کلاس بدون نام";

            const subject = document.createElement("span");
            subject.textContent = item.subject || "درس مشخص نشده";

            const code = document.createElement("small");
            code.textContent = `کد کلاس: ${item.code}`;

            card.append(title, subject, code);

            classList.appendChild(card);

        });

    }

    // Join class
    joinClassForm.addEventListener("submit", event => {

        event.preventDefault();

        const code = classCodeInput.value.trim();

        if (!code) {
            showMessage("لطفاً کد کلاس را وارد کن.");
            return;
        }

        /*
          فعلاً کد کلاس فقط در مرورگر ذخیره می‌شود.
          برای عضویت واقعی باید کلاس‌ها به یک
          پایگاه داده مشترک متصل شوند.
        */

        const classes = getClasses();

        const exists = classes.some(
            item => item.code === code
        );

        if (exists) {
            showMessage("این کلاس قبلاً ثبت شده است.");
            return;
        }

        showMessage(
            "برای بررسی و عضویت در کلاس، اتصال به پایگاه داده مشترک لازم است."
        );

    });

    function showMessage(message) {
        joinMessage.textContent = message;
    }

    // Logout
    logoutBtn.addEventListener("click", () => {

        if (confirm("آیا از خروج از حساب خود مطمئنی؟")) {
            SessionManager.logout();
        }

    });

    // Navigation active state
    document.querySelectorAll(".nav-item[href^='#']").forEach(link => {

        link.addEventListener("click", () => {

            document.querySelectorAll(".nav-item").forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });

    });

    // Initial render
    renderClasses();

});