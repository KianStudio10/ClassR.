/* =====================================
   ClassR Chat Manager
   Version: 0.1.0
   ===================================== */

const ChatManager = (() => {

    const STORAGE_KEY = "classr_messages";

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
                localStorage.getItem(STORAGE_KEY) || "{}"
            );
        } catch {
            return {};
        }

    }

    function saveAll(data) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );

    }

    function sendMessage(classId, text) {

        const user = getCurrentUser();

        if (!text || !text.trim()) {
            throw new Error("متن پیام خالی است.");
        }

        const classroom = ClassManager.getClass(classId);

        if (classroom.status !== "active") {
            throw new Error("چت این کلاس فعال نیست.");
        }

        const data = readAll();

        if (!data[classId]) {
            data[classId] = [];
        }

        const message = {

            id: crypto.randomUUID(),

            classId,

            senderId: user.id,

            senderName: user.firstName,

            senderRole: user.role,

            text: text.trim(),

            createdAt: new Date().toISOString()

        };

        data[classId].push(message);

        data[classId] = data[classId].slice(-500);

        saveAll(data);

        return message;

    }

    function getMessages(classId) {

        ClassManager.getClass(classId);

        const data = readAll();

        return data[classId] || [];

    }

    function deleteMessage(classId, messageId) {

        const user = getCurrentUser();

        const classroom = ClassManager.getClass(classId);

        const data = readAll();

        const messages = data[classId] || [];

        const message = messages.find(
            item => item.id === messageId
        );

        if (!message) {
            throw new Error("پیام پیدا نشد.");
        }

        const canDelete =
            message.senderId === user.id ||
            classroom.ownerId === user.id;

        if (!canDelete) {
            throw new Error("اجازه حذف این پیام را ندارید.");
        }

        data[classId] = messages.filter(
            item => item.id !== messageId
        );

        saveAll(data);

        return true;

    }

    return {
        sendMessage,
        getMessages,
        deleteMessage
    };

})();

window.ChatManager = ChatManager;
