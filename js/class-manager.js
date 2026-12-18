/* =====================================
   ClassR Class Manager
   Version: 0.1.0
   ===================================== */

const ClassManager = (() => {

    const STORAGE_KEY = "classr_classes";

    function getCurrentUser() {

        const user = SessionManager.getSession();

        if (!user) {
            throw new Error("ابتدا وارد حساب شوید.");
        }

        return user;
    }

    function readAll() {

        try {
            return JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
        } catch {
            return [];
        }
    }

    function saveAll(classes) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(classes)
        );

    }

    function generateCode() {

        return crypto.randomUUID()
            .replace(/-/g, "")
            .substring(0, 8)
            .toUpperCase();

    }

    function createClass(name, description = "") {

        const user = getCurrentUser();

        if (!["teacher", "manager", "owner"].includes(user.role)) {
            throw new Error("اجازه ساخت کلاس را ندارید.");
        }

        if (!name || name.trim().length < 3) {
            throw new Error("نام کلاس باید حداقل ۳ کاراکتر باشد.");
        }

        const classes = readAll();

        const newClass = {

            id: crypto.randomUUID(),

            code: generateCode(),

            name: name.trim(),

            description: description.trim(),

            ownerId: user.id,

            ownerName: user.firstName,

            members: [
                {
                    userId: user.id,
                    role: user.role,
                    joinedAt: new Date().toISOString()
                }
            ],

            status: "active",

            createdAt: new Date().toISOString()

        };

        classes.push(newClass);

        saveAll(classes);

        return newClass;

    }

    function joinClass(code) {

        const user = getCurrentUser();

        const classes = readAll();

        const classroom = classes.find(
            item => item.code === code.trim().toUpperCase()
        );

        if (!classroom) {
            throw new Error("کلاس پیدا نشد.");
        }

        if (classroom.status !== "active") {
            throw new Error("این کلاس فعال نیست.");
        }

        const exists = classroom.members.some(
            member => member.userId === user.id
        );

        if (exists) {
            throw new Error("شما قبلاً عضو این کلاس شده‌اید.");
        }

        classroom.members.push({

            userId: user.id,

            role: user.role,

            joinedAt: new Date().toISOString()

        });

        saveAll(classes);

        return classroom;

    }

    function getMyClasses() {

        const user = getCurrentUser();

        return readAll().filter(classroom =>
            classroom.members.some(
                member => member.userId === user.id
            )
        );

    }

    function getClass(id) {

        const user = getCurrentUser();

        const classroom = readAll().find(
            item => item.id === id
        );

        if (!classroom) {
            throw new Error("کلاس پیدا نشد.");
        }

        const isMember = classroom.members.some(
            member => member.userId === user.id
        );

        if (!isMember) {
            throw new Error("شما عضو این کلاس نیستید.");
        }

        return classroom;

    }

    function closeClass(id) {

        const user = getCurrentUser();

        const classes = readAll();

        const classroom = classes.find(
            item => item.id === id
        );

        if (!classroom) {
            throw new Error("کلاس پیدا نشد.");
        }

        if (
            classroom.ownerId !== user.id &&
            !["manager", "owner"].includes(user.role)
        ) {
            throw new Error("اجازه بستن این کلاس را ندارید.");
        }

        classroom.status = "closed";

        classroom.closedAt = new Date().toISOString();

        saveAll(classes);

        return true;

    }

    return {
        createClass,
        joinClass,
        getMyClasses,
        getClass,
        closeClass
    };

})();

window.ClassManager = ClassManager;
