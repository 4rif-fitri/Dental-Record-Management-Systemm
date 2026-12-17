
const TabsHeader = ({ setActiveTab, linkTabs, activeTab }) => {
    return (
        <div className="grid grid-cols-4 items-center border border-black bg-white shadow-[2px_2px_0px_#000]">
            {linkTabs.map((tab) => (
                <button
                    key={tab.text}
                    type="button"
                    onClick={() => setActiveTab(tab.text)}
                    className={`w-full border-r border-black px-2 py-3 text-sm font-bold transition last:border-r-0 ${
                        activeTab === tab.text
                            ? "bg-[#c5f36a] text-black"
                            : "bg-white text-black hover:bg-[#f1f0f5]"
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

export default TabsHeader;
