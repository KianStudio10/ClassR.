/* =====================================
   ClassR Notification Manager
   Version: 0.1.0
   ===================================== */

const NotificationManager = (() => {

    const STORAGE_KEY = "classr_notifications";

    function getCurrentUser() {

        const session = SessionManager.getSession();

        if (!session) {
            throw new Error("ابتدا وارد حساب شوید.");
        }

        return session;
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

    function getNotifications() {

        const user = getCurrentUser();

        const data = readAll();

        return data[user.id] || [];

    }

    function send(title, message, type = "general") {

        const user = getCurrentUser();

        if (!title || !message) {
            throw new Error("عنوان و متن اعلان الزامی است.");
        }

        const data = readAll();

        if (!data[user.id]) {
            data[user.id] = [];
        }

        const notification = {

            id: crypto.randomUUID(),

            title: String(title),

            message: String(message),

            type,

            read: false,

            createdAt: new Date().toISOString()

        };

        data[user.id].unshift(notification);

        data[user.id] = data[user.id].slice(0, 100);

        saveAll(data);

        return notification;

    }

    function markAsRead(id) {

        const user = getCurrentUser();

        const data = readAll();

        const notifications = data[user.id] || [];

        const item = notifications.find(
            notification => notification.id === id
        );

        if (!item) return false;

        item.read = true;

        saveAll(data);

        return true;
    }

    function markAllAsRead() {

        const user = getCurrentUser();

        const data = readAll();

        data[user.id] = data[user.id] || [];

        data[user.id].forEach(item => {
            item.read = true;
        });

        saveAll(data);

        return true;
    }

    function deleteNotification(id) {

        const user = getCurrentUser();

        const data = readAll();

        data[user.id] = (data[user.id] || []).filter(
            item => item.id !== id
        );

        saveAll(data);

        return true;
    }

    function unreadCount() {

        return getNotifications().filter(
            item => !item.read
        ).length;

    }

    return {
        getNotifications,
        send,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        unreadCount
    };

})();

window.NotificationManager = NotificationManager;
