
import logo from "../assets/UTeM Health Center Logo.png";

const AuthLayout = ({ children }) => {
    return (
        <div className="relative min-h-screen w-full bg-[#f3f2f7] flex items-center justify-center p-4 sm:p-6 overflow-hidden">

            {/* Background Grid */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.12]"
                style={{
                    backgroundImage: `
                        linear-gradient(#000 1px, transparent 1px),
                        linear-gradient(90deg, #000 1px, transparent 1px)
                    `,
                    backgroundSize: "40px 40px",
                }}
            />

            {/* Top Left Decoration */}
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-[#c5f36a] rounded-full border-2 border-black opacity-70 pointer-events-none" />

            {/* Top Right Decoration */}
            <div className="absolute top-16 right-[8%] w-16 h-16 border-2 border-black rotate-12 pointer-events-none" />

            {/* Bottom Left Decoration */}
            <div className="absolute bottom-16 left-[10%] w-20 h-20 bg-[#c5f36a] border-2 border-black rotate-45 pointer-events-none" />

            {/* Bottom Right Decoration */}
            <div className="absolute -bottom-24 -right-20 w-72 h-72 bg-[#d9d6e8] rounded-full border-2 border-black pointer-events-none" />

            {/* Small Decorative Dots */}
            <div className="absolute top-[25%] left-[8%] grid grid-cols-3 gap-2 pointer-events-none">
                {Array.from({ length: 9 }).map((_, index) => (
                    <div
                        key={index}
                        className="w-2 h-2 rounded-full bg-black opacity-40"
                    />
                ))}
            </div>

            {/* Main Container */}
            <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 bg-white border-2 border-black shadow-[7px_7px_0px_#000]">

                {/* Login Form */}
                <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
                    <div className="w-full max-w-[420px] mx-auto">
                        {children}
                    </div>
                </div>

                {/* Logo / Branding */}
                <div className="relative hidden lg:flex flex-col items-center justify-center border-l-2 border-black bg-[#f9faf7] p-10 overflow-hidden">

                    {/* Logo Background Decoration */}
                    <div className="absolute top-8 right-8 w-20 h-20 border-2 border-black rotate-12 opacity-20" />

                    <div className="absolute bottom-10 left-10 w-24 h-24 bg-[#c5f36a] border-2 border-black rounded-full opacity-40" />

                    {/* Logo */}
                    <div className="relative z-10 w-full max-w-[350px] aspect-square flex items-center justify-center">
                        <img
                            src={logo}
                            alt="UTeM Health Center Logo"
                            className="w-full h-full object-contain"
                        />
                    </div>

                </div>

            </div>

        </div>
    );
};

export default AuthLayout;
