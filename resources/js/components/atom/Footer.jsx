
import pku from "../../assets/UTeM Health Center Crescent Logo.png";
import ftmk from "../../assets/FTMK-logo.png";
import utem from "../../assets/logo utem.png";

export const Footer = () => {
    return (
        <footer className="border border-black bg-[#f1f0f5] p-5">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div>
                    <div className="mb-3 flex items-center gap-3">
                        <img
                            src={pku}
                            alt="UTeM Health Centre"
                            className="h-12 w-12 object-contain"
                        />
                    </div>

                    <p className="text-sm font-bold text-black">
                        UTeM Health Centre
                    </p>
                </div>

                <div>
                    <h3 className="mb-3 text-sm font-black text-black">
                        Resources
                    </h3>

                    <div className="space-y-2 text-sm text-gray-600">
                        <a
                            href="https://www.utem.edu.my/"
                            target="_blank"
                            rel="noreferrer"
                            className="block hover:text-black hover:underline"
                        >
                            UTeM Website
                        </a>

                        <a
                            href="https://pusatkesihatan.utem.edu.my/en/"
                            target="_blank"
                            rel="noreferrer"
                            className="block hover:text-black hover:underline"
                        >
                            Health Centre
                        </a>
                    </div>
                </div>

                <div>
                    <h3 className="mb-3 text-sm font-black text-black">
                        Contact Us
                    </h3>

                    <div className="space-y-2 text-sm text-gray-600">
                        <p>
                            <i className="fa-solid fa-envelope mr-2"></i>
                            pusatkesihatanutem@utem.edu.my
                        </p>

                        <p>
                            <i className="fa-solid fa-phone mr-2"></i>
                            06-2292308
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black pt-4">
                <div className="flex items-center gap-4">
                    <img
                        src={ftmk}
                        alt="FTMK"
                        className="h-9 object-contain"
                    />
                    <img
                        src={utem}
                        alt="UTeM"
                        className="h-9 object-contain"
                    />
                </div>

                <p className="text-xs text-gray-500">
                    © UTeM Health Centre
                </p>
            </div>
        </footer>
    );
};

export default Footer;
