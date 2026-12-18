
/* =====================================
   ClassR - Role Selector
   Version: 0.2.0
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {

    const roleButtons = document.querySelectorAll(".role");
    const inviteField = document.querySelector(".invite-field");

    if (!roleButtons.length) {
        console.warn("ClassR: No role buttons found.");
        return;
    }

    // Default role
    let selectedRole = "student";

    // Public registration state
    window.ClassRRegistration = {
        selectedRole: "student",

        getRole() {
            return this.selectedRole;
        },

        setRole(role) {
            const button = [...roleButtons].find(
                item => item.dataset.role === role
            );

            if (button) {
                button.click();
            }
        }
    };

    function updateRole(role) {

        selectedRole = role;

        window.ClassRRegistration.selectedRole = role;

        roleButtons.forEach(button => {

            const isActive = button.dataset.role === role;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

        if (inviteField) {

            const isStudent = role === "student";

            inviteField.classList.toggle(
                "hidden",
                isStudent
            );

            const inviteInput = inviteField.querySelector("input");

            if (inviteInput) {

                inviteInput.disabled = isStudent;

                inviteInput.required = !isStudent;

                if (isStudent) {
                    inviteInput.value = "";
                }

            }

        }

    }

    // Role selection
    roleButtons.forEach(button => {

        button.type = "button";

        button.addEventListener("click", () => {

            const role = button.dataset.role;

            if (!role) return;

            updateRole(role);

        });

    });

    // Initialize
    updateRole("student");

});
