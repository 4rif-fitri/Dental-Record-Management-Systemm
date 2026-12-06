import {useEffect} from "react";

const _condotionTab = ({toothFinding}) => {

    useEffect(() => {

        toothFinding = toothFinding.filter(data => data.type === "Condition")
        console.log(toothFinding)

    }, [toothFinding])

    return <div>

    </div>
}

export default _condotionTab
