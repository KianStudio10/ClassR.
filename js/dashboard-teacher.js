/* =====================================================
   ClassR Teacher Dashboard
   Version: 1.3.0
   KIAN STUDIO
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    // =================================================
    // ELEMENTS
    // =================================================

    const form = document.getElementById("createClassForm");

    const classNameInput = document.getElementById("newClassName");
    const classSubjectInput = document.getElementById("newClassSubject");

    const classList = document.getElementById("classList");
    const classCount = document.getElementById("classCount");
    const classBadge = document.getElementById("classBadge");
    const createMessage = document.getElementById("createMessage");

    const logoutBtn = document.getElementById("logoutBtn");

    const userName = document.getElementById("userName");
    const welcomeName = document.getElementById("welcomeName");
    const userAvatar = document.getElementById("userAvatar");
    const topAvatar = document.getElementById("topAvatar");

    const userSubject = document.getElementById("userSubject");
    const accountUsername = document.getElementById("accountUsername");
    const accountFullName = document.getElementById("accountFullName");
    const accountFullNameDisplay = document.getElementById("accountFullNameDisplay");
    const accountSubject = document.getElementById("accountSubject");
    const accountAvatar = document.getElementById("accountAvatar");

    // =================================================
    // SESSION
    // =================================================

    let session = null;

    try {
        if (window.SessionManager &&
            typeof window.SessionManager.getSession === "function") {

            session = window.SessionManager.getSession();
        }
    } catch (error) {
        console.error("Session error:", error);
    }

    if (!session) {
        console.error("No active session found.");
        alert("ابتدا وارد حساب کاربری خود شوید.");
        window.location.href = "login.html";
        return;
    }

    const role = String(session.role || "").toLowerCase();

    if (role !== "teacher") {
        alert("این صفحه مخصوص معلمان است.");
        window.location.href = "index.html";
        return;
    }

    const username = session.username || "teacher";

    const firstName = session.firstName || "معلم";
    const lastName = session.lastName || "";

    const fullName = (firstName + " " + lastName).trim();
    const subjectName = session.subject || "درس مشخص نشده";

    // =================================================
    // PROFILE
    // =================================================

    function setText(element, value) {
        if (element) {
            element.textContent = value;
        }
    }

    setText(userName, fullName);
    setText(welcomeName, firstName);
    setText(userSubject, subjectName);

    setText(accountUsername, username);
    setText(accountFullName, fullName);
    setText(accountFullNameDisplay, fullName);
    setText(accountSubject, subjectName);

    setText(userAvatar, firstName.charAt(0));
    setText(topAvatar, firstName.charAt(0));
    setText(accountAvatar, firstName.charAt(0));

    // =================================================
    // STORAGE
    // =================================================

    const STORAGE_KEY =
        "classr_teacher_classes_" + encodeURIComponent(username);

    function loadClasses() {

        try {
            const data = localStorage.getItem(STORAGE_KEY);

            if (!data) return [];

            const parsed = JSON.parse(data);

            return Array.isArray(parsed) ? parsed : [];

        } catch (error) {

            console.error("Loading classes failed:", error);

            return [];
        }
    }

    function saveClasses() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(classes)
            );

            return true;

        } catch (error) {

            console.error("Saving classes failed:", error);

            return false;
        }
    }

    let classes = loadClasses();

    // =================================================
    // CLASS CODE
    // =================================================

    function generateClassCode() {

        const characters =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        let code = "CR-";

        for (let i = 0; i < 5; i++) {

            code += characters[
                Math.floor(Math.random() * characters.length)
            ];
        }

        return code;
    }

    function generateUniqueCode() {

        let code;

        do {
            code = generateClassCode();
        } while (classes.some(item => item.code === code));

        return code;
    }

    // =================================================
    // MESSAGE
    // =================================================

    function showMessage(message, type) {

        if (!createMessage) return;

        createMessage.textContent = message;

        createMessage.className =
            "form-message " + (type || "success");
    }

    // =================================================
    // CREATE CLASS
    // =================================================

    if (form) {

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = classNameInput
                ? classNameInput.value.trim()
                : "";

            const subject = classSubjectInput
                ? classSubjectInput.value.trim()
                : "";

            if (name.length < 3) {

                showMessage(
                    "نام کلاس باید حداقل ۳ حرف داشته باشد.",
                    "error"
                );

                return;
            }

            if (!subject) {

                showMessage(
                    "لطفاً درس کلاس را انتخاب کنید.",
                    "error"
                );

                return;
            }

            const newClass = {

                id: "class_" + Date.now(),

                name: name,

                subject: subject,

                code: generateUniqueCode(),

                teacherUsername: username,

                createdAt: new Date().toLocaleDateString("fa-IR")
            };

            classes.unshift(newClass);

            if (!saveClasses()) {

                classes.shift();

                showMessage(
                    "ذخیره کلاس انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.",
                    "error"
                );

                return;
            }

            renderClasses();

            form.reset();

            showMessage(
                "کلاس با موفقیت ساخته شد! کد کلاس: " +
                newClass.code,
                "success"
            );

            console.log("Class created:", newClass);

        });

    } else {

        console.error("createClassForm not found!");
    }

    // =================================================
    // RENDER CLASSES
    // =================================================

    function renderClasses() {

        if (!classList) {
            console.error("classList not found!");
            return;
        }

        classList.innerHTML = "";

        setText(classCount, classes.length);
        setText(classBadge, classes.length + " کلاس");

        if (classes.length === 0) {

            classList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">▦</div>
                    <h3>هنوز کلاسی نساخته‌اید</h3>
                    <p>برای ساخت اولین کلاس از بخش ساخت کلاس استفاده کنید.</p>
                </div>
            `;

            return;
        }

        classes.forEach(function (item) {

            const card = document.createElement("article");

            card.className = "class-card";

            const title = document.createElement("h3");
            title.textContent = item.name;

            const subject = document.createElement("p");
            subject.textContent = "درس: " + item.subject;

            const code = document.createElement("div");
            code.className = "class-code";
            code.textContent = "کد کلاس: " + item.code;

            const date = document.createElement("small");
            date.textContent = "تاریخ ساخت: " + item.createdAt;

            const actions = document.createElement("div");
            actions.className = "class-actions";

            const enterButton = document.createElement("button");

            enterButton.type = "button";
            enterButton.className = "enter-class-btn";
            enterButton.textContent = "ورود به کلاس";

            enterButton.addEventListener("click", function () {

                window.location.href =
                    "ClassroomTeacher.html?classId=" +
                    encodeURIComponent(item.id);
            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "delete-class-btn";
            deleteButton.textContent = "حذف کلاس";

            deleteButton.addEventListener("click", function () {

                deleteClass(item.id);
            });

            actions.appendChild(enterButton);
            actions.appendChild(deleteButton);

            card.appendChild(title);
            card.appendChild(subject);
            card.appendChild(code);
            card.appendChild(date);
            card.appendChild(actions);

            classList.appendChild(card);

        });
    }

    // =================================================
    // DELETE CLASS
    // =================================================

    function deleteClass(id) {

        const confirmed = confirm(
            "آیا از حذف این کلاس مطمئن هستید؟"
        );

        if (!confirmed) return;

        const oldClasses = [...classes];

        classes = classes.filter(function (item) {
            return item.id !== id;
        });

        if (!saveClasses()) {

            classes = oldClasses;

            showMessage("حذف کلاس ذخیره نشد.", "error");

            return;
        }

        renderClasses();

        showMessage("کلاس حذف شد.", "success");
    }

    // =================================================
    // LOGOUT
    // =================================================

    if (logoutBtn) {

        logoutBtn.addEventListener("click", function () {

            if (window.SessionManager &&
                typeof window.SessionManager.logout === "function") {

                window.SessionManager.logout();

            } else {

                sessionStorage.clear();

                window.location.href = "login.html";
            }
        });
    }

    // =================================================
    // INITIALIZE
    // =================================================

    renderClasses();

    console.log("================================");
    console.log("ClassR Teacher Dashboard Ready");
    console.log("Teacher:", username);
    console.log("Classes:", classes.length);
    console.log("================================");

});