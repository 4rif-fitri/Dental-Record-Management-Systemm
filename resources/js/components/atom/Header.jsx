
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import Swal from "sweetalert2";

export const Header = ({ setSidebarOpen }) => {
    const handleLogout = () => {
        Swal.fire({
            title: "Are you sure?",
            text: "You will be logged out from the system.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, logout",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#c5f36a",
            cancelButtonColor: "#6b7280",
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route("logout"));
            }
        });
    };

    return (
        <header className="flex min-h-[64px] items-center justify-between border border-black bg-[#f1f0f5] px-4">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-black bg-white text-black transition hover:bg-[#c5f36a]"
                >
                    <i className="fa-solid fa-bars"></i>
                </button>
            </div>

            <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-sm border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
            >
                <i className="fa-solid fa-right-from-bracket"></i>
                Logout
            </button>
        </header>
    );
};
