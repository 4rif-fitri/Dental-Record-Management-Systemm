const ChartCard = ({title, children}) => {
    return (
        <div className="min-w-0 bg-white p-y-4 text-center">
            <h3 className="mb-4 text-base font-black">
                {title}
            </h3>

            {children}
        </div>
    )
}
export default ChartCard
