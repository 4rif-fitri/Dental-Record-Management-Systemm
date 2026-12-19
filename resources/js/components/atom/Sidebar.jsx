
import { Link, usePage } from "@inertiajs/react";
import logo from "../../assets/UTeM Health Center Crescent Logo.png";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
    const page = usePage();
    const { auth } = page.props;

    const currentUrl = page.url || window.location.pathname;
    const role = auth?.user?.role;

    const menuItems = {
        patient: [
            {
                label: "Appointment Form",
                link: "/patient-book-appointment",
                icon: "fa-solid fa-calendar-plus",
            },
            {
                label: "Appointment List",
                link: "/patient-appointment",
                icon: "fa-solid fa-calendar-check",
            },
            {
                label: "My Examination",
                link: "/patient-examination",
                icon: "fa-solid fa-tooth",
            },
            {
                label: "My Profile",
                link: "/user-profile",
                icon: "fa-solid fa-user",
            },
        ],

        clinicStaff: [
            {
                label: "Queues List",
                link: "/list-queue",
                icon: "fa-solid fa-users",
            },
            {
                label: "My Profile",
                link: "/user-profile",
                icon: "fa-solid fa-user",
            },
        ],

        dentist: [
            {
                label: "Appointments",
                link: "/dentist-list-appointment",
                icon: "fa-solid fa-calendar-check",
            },
            {
                label: "Patients",
                link: "/dentist-list-patient",
                icon: "fa-solid fa-users",
            },
            {
                label: "Tooth Conditions",
                link: "/tooth-conditions",
                icon: "fa-solid fa-tooth",
            },
            {
                label: "Treatments",
                link: "/treatments",
                icon: "fa-solid fa-briefcase-medical",
            },
            {
                label: "My Profile",
                link: "/user-profile",
                icon: "fa-solid fa-user",
            },
        ],
    };

    const menus = menuItems[role] || [];

    const isActive = (link) =>
        currentUrl === link || currentUrl.startsWith(`${link}/`);

    return (
        <>
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col border-r border-black bg-gray-800 transition-transform duration-300 lg:translate-x-0 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-[64px] items-center gap-3 border-b bg-[#f1f0f5] border-black p-4">
                    <img
                        src={logo}
                        alt="UTeM Health Centre"
                        className="h-15 w-full object-contain"
                    />

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-black bg-white lg:hidden"
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-5">
                    <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                        Menu
                    </p>

                    <div className="space-y-1">
                        {menus.map((item) => (
                            <Link
                                key={item.link}
                                href={item.link}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-sm border px-3 py-2.5 text-sm transition ${
                                    isActive(item.link)
                                        ? "border-black bg-[#c5f36a] font-bold text-black shadow-[2px_2px_0px_#000]"
                                        : "border-transparent text-white hover:border-black hover:text-black hover:bg-white"
                                }`}
                            >
                                <i className={`${item.icon} w-4 text-center`}></i>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;
