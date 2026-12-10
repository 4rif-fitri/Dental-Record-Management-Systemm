const TabsHeader = ({setActiveTab, linkTabs, activeTab}) => {
    return (
        <div className="grid grid-cols-4 items-center">
            {linkTabs.map((tab) => (
                <button key={tab.text} onClick={() => setActiveTab(tab.text)}
                        className={`btn w-full ${activeTab === tab.text ? "btn-primary" : "bg-white text-black border"}`}>
                    {tab.label}
                </button>
            ))}
        </div>
    )
}

export default TabsHeader
