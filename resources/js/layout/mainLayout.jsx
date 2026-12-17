
import { useState } from "react";
import Sidebar from "@/components/atom/Sidebar.jsx";
import { Header } from "@/components/atom/Header.jsx";
import { Footer } from "@/components/atom/Footer.jsx";
import ConsentModal from "@/components/modal/ConsentModal.jsx";

const MainLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-[#f1f0f5] text-black">
            <ConsentModal />

            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-4 lg:ml-[240px]">
                <Header setSidebarOpen={setSidebarOpen} />

                <main className="min-h-0 flex-1 p-4">
                    {children}
                </main>

                <Footer />
            </div>
        </div>
    );
};

export default MainLayout;
