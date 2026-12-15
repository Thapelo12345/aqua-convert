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
      <div className="max-w-md mx-auto p-4 border border-white rounded-lg bg-linear-to-b from-red-100 to-red-50 flex items-start space-x-3 shadow-md">
        <div className="shrink-0">
          <div className="w-10 h-10 flex items-center justify-center bg-white border border-red-300 rounded-full">
            <span className="text-red-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-6"
              >
                <path
                  fill-rule="evenodd"
                  d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
                  clip-rule="evenodd"
                ></path>
              </svg>
            </span>
          </div>
        </div>
        <div className="flex flex-col justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            This is an error message
          </h3>

          <p className="text-gray-700 text-sm">
            {errorMessage}
          </p>

        <button 
        className="font-bold my-4 mx-auto cursor-pointer"
        onClick={()=> window.location.reload()}
        >Try again</button>
        </div>

      </div>
    </dialog>
  );
}
