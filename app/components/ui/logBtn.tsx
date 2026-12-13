"use client"
import { UserCircleIcon } from "@heroicons/react/24/outline";

type PROP ={
    btnAction: ()=> void;
}
export default function LogInBtn({ btnAction }: PROP){
    return(
    <button
     className="btn-124"
     onClick={btnAction}
     >
        LOGIN
        <UserCircleIcon className="font-extrabold text-white w-[40%] h-[40%] min-w-3 max-w-5 min-h-3 max-h-5 mx-1" />
    </button>
    )
}