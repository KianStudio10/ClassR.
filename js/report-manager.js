/* =====================================
   ClassR Report Manager
   Version: 0.1.0
   ===================================== */

const ReportManager = (() => {

    function getCurrentUser() {
        const user = SessionManager.currentUser();

        if (!user) {
            throw new Error("ابتدا وارد حساب کاربری شوید.");
        }

        return user;
    }

    function getActivities() {
        if (!window.ActivityManager) {
            return [];
        }

        return ActivityManager.getAll() || [];
    }

    function getSystemReport() {
        const user = getCurrentUser();
        const activities = getActivities();

        return {
            generatedAt: new Date().toISOString(),

            user: {
                id: user.id,
                username: user.username,
                role: user.role
            },

            totalActivities: activities.length,

            activities: activities
        };
    }

    function getUserReport(username) {
        getCurrentUser();

        const activities = getActivities();

        return activities.filter(activity =>
            activity.username === username ||
            activity.data?.username === username
        );
    }

    function getActivitySummary() {
        const activities = getActivities();

        const summary = {};

        activities.forEach(activity => {
            const type = activity.type || "unknown";
            summary[type] = (summary[type] || 0) + 1;
        });

        return summary;
    }

    function exportReport() {
        const report = getSystemReport();

        const blob = new Blob(
            [JSON.stringify(report, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `ClassR-Report-${Date.now()}.json`;
        link.click();

        URL.revokeObjectURL(url);

        return true;
    }

    return {
        getSystemReport,
        getUserReport,
        getActivitySummary,
        exportReport
    };
})();
