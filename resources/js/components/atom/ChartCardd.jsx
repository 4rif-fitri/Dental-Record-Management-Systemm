const ChartCard = ({title, children}) => {
    return (
        <div className="min-w-0 bg-white p-4 text-center border-2 shadow-[3px_3px_0px_#000]">
            <h3 className="mb-4 text-base font-black">
                {title}
            </h3>

            {children}
        </div>
    )
}
export default ChartCard
