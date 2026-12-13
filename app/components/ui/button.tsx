import { RefObject } from "react";
import { userStore } from "@/app/stateManagement/userState";

type PROPS ={
buttonText: string;
buttonAction: ()=> void;
load?: boolean;
buttonRef?: RefObject<HTMLButtonElement | null>;
}
export default function Button({ buttonRef, buttonText, buttonAction, load = false }: PROPS){

const appIsProcessing = userStore((state)=> state.appIsProcessing)

return(
<button 
ref={buttonRef}
type="button" 
className=" m-2 credits-button"
// disabled={load}
disabled={appIsProcessing}
onClick={buttonAction}
>
  <span className="credits-button-fold"></span>
  <div className="credits-button-points-wrapper">
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
    <i className="credits-button-point"></i>
  </div>
  <span className="credits-button-inner text-xs">
    <svg className="credits-button-icon" fill="none" stroke="currentColor" viewBox="0 0 25 25" xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2">
      <polyline points="13.18 1.37 13.18 9.64 21.45 9.64 10.82 22.63 10.82 14.36 2.55 14.36 13.18 1.37"></polyline>
    </svg>
    {buttonText}
  </span>
</button>
    )
}