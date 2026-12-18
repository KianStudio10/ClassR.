/* =========================================
   ClassR Teacher Dashboard
   Version: 1.2.0
   KIAN STUDIO
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // ELEMENTS
    // =========================================

    const createClassForm = document.getElementById("createClassForm");
    const classNameInput = document.getElementById("newClassName");
    const classSubjectInput = document.getElementById("newClassSubject");

    const classList = document.getElementById("classList");
    const classCount = document.getElementById("classCount");
    const classBadge = document.getElementById("classBadge");
    const createMessage = document.getElementById("createMessage");

    const logoutBtn = document.getElementById("logoutBtn");

    // =========================================
    // SESSION
    // =========================================

    let session = null;

    if (window.SessionManager &&
        typeof SessionManager.getSession === "function") {

        session = SessionManager.getSession();
    }

    if (!session) {
        window.location.href = "login.html";
        return;
    }

    if (session.role !== "teacher") {
        alert("شما اجازه ورود به پنل معلم را ندارید.");
        window.location.href = "index.html";
        return;
    }

    const username = session.username;

    const storageKey =
        "classr_teacher_classes_" + encodeURIComponent(username);

    // =========================================
    // STORAGE
    // =========================================

    function loadClasses() {
        try {
            const saved = localStorage.getItem(storageKey);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error("Class loading error:", error);
            return [];
        }
    }

    function saveClasses(classes) {
        localStorage.setItem(storageKey, JSON.stringify(classes));
    }

    let classes = loadClasses();

    // =========================================
    // HELPERS
    // =========================================

    function generateClassCode() {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        let code = "CR-";

        for (let i = 0; i < 5; i++) {
            code += chars.charAt(
                Math.floor(Math.random() * chars.length)
            );
        }

        return code;
    }

    function generateClassId() {
        return "class_" +
            Date.now() +
            "_" +
            Math.random().toString(36).substring(2, 8);
    }

    function showMessage(message, type = "success") {
        if (!createMessage) return;

        createMessage.textContent = message;
        createMessage.className = "form-message " + type;
    }

    // =========================================
    // RENDER CLASSES
    // =========================================

    function renderClasses() {

        if (!classList) {
            console.error("classList element not found!");
            return;
        }

        classList.innerHTML = "";

        if (classCount) {
            classCount.textContent = classes.length;
        }

        if (classBadge) {
            classBadge.textContent = classes.length;
        }

        if (classes.length === 0) {

            classList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📚</div>
                    <h3>هنوز کلاسی نساخته‌اید</h3>
                    <p>
                        از بخش ساخت کلاس، اولین کلاس خود را ایجاد کنید.
                    </p>
                </div>
            `;

            return;
        }

        classes.forEach((classItem) => {

            const card = document.createElement("article");
            card.className = "class-card";

            const title = document.createElement("h3");
            title.textContent = classItem.name;

            const subject = document.createElement("p");
            subject.textContent = "درس: " + classItem.subject;

            const code = document.createElement("div");
            code.className = "class-code";
            code.textContent = "کد کلاس: " + classItem.code;

            const date = document.createElement("small");
            date.textContent = "تاریخ ساخت: " + classItem.createdAt;

            const actions = document.createElement("div");
            actions.className = "class-actions";

            const enterButton = document.createElement("button");
            enterButton.type = "button";
            enterButton.textContent = "ورود به کلاس";
            enterButton.className = "enter-class-btn";

            enterButton.addEventListener("click", () => {
                window.location.href =
                    "ClassroomTeacher.html?classId=" +
                    encodeURIComponent(classItem.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "حذف کلاس";
            deleteButton.className = "delete-class-btn";

            deleteButton.addEventListener("click", () => {
                deleteClass(classItem.id);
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

    // =========================================
    // CREATE CLASS
    // =========================================

    if (!createClassForm) {
        console.error("createClassForm not found!");
    } else {

        createClassForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const name = classNameInput?.value.trim();
            const subject = classSubjectInput?.value.trim();

            if (!name) {
                showMessage("لطفاً نام کلاس را وارد کنید.", "error");
                return;
            }

            if (!subject) {
                showMessage("لطفاً درس کلاس را انتخاب کنید.", "error");
                return;
            }

            const newClass = {
                id: generateClassId(),
                name: name,
                subject: subject,
                code: generateClassCode(),
                teacherUsername: username,
                createdAt: new Date().toLocaleDateString("fa-IR")
            };

            classes.unshift(newClass);

            try {
                saveClasses(classes);
            } catch (error) {
                console.error("Class saving error:", error);
                showMessage("ذخیره کلاس انجام نشد. فضای ذخیره‌سازی را بررسی کنید.", "error");
                classes.shift();
                return;
            }

            renderClasses();

            createClassForm.reset();

            showMessage(
                "کلاس با موفقیت ساخته شد. کد کلاس: " + newClass.code,
                "success"
            );

            console.log("New class created:", newClass);
        });
    }

    // =========================================
    // DELETE CLASS
    // =========================================

    function deleteClass(classId) {

        const confirmed = confirm(
            "آیا از حذف این کلاس مطمئن هستید؟"
        );

        if (!confirmed) return;

        classes = classes.filter(
            item => item.id !== classId
        );

        saveClasses(classes);
        renderClasses();

        showMessage("کلاس با موفقیت حذف شد.", "success");
    }

    // =========================================
    // LOGOUT
    // =========================================

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {

            if (window.SessionManager &&
                typeof SessionManager.logout === "function") {

                SessionManager.logout();

            } else {

                sessionStorage.removeItem("ClassR_Session");
                window.location.href = "login.html";
            }
        });
    }

    // =========================================
    // INITIALIZE
    // =========================================

    renderClasses();

    console.log("ClassR Teacher Dashboard loaded successfully.");
});