import ErrorCard from "../ui/errorCard"

type PROP = {
  errorMessage: string;
};
export default function ErrorDialod({ errorMessage}:PROP) {
  return (
    <dialog 
    className="absolute inset-0 flex flex-col items-center justify-center w-screen h-screen z-30"
    style={{
     backgroundImage: "url('/images/error 2.png')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    }}
    >
      <ErrorCard errorMessage={errorMessage}/>
    </dialog>
  );
}
