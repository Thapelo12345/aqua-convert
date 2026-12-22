
import ErrorCard from "../ui/errorCard"

type PROP = {
  errorMessage: string;
resetErrorBoundary?: (...args: unknown[]) => void;
}

export default function MiniError({ errorMessage, resetErrorBoundary }:PROP){

    return(
      <dialog
     
      className="aboslute inset-0 flex flex-col items-center justify-center bg-black/60 w-screen h-screen z-30">

      <ErrorCard errorMessage={errorMessage} restBoundary={resetErrorBoundary}/> 
      </dialog>
    )
}