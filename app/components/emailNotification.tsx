"use client";

type PROP ={
closeNotification: (value: boolean)=> void;
}

export default function EmailNotification({ closeNotification }: PROP) {
  return (
    <div className="card">
      <div className="flex flex-col items-center justify-evenly bg">
        <h5
          className="text-center text-md text-white font-bold"
          style={{ textShadow: "0 0 1px black" }}
        >
          Please verify your email address
        </h5>

        <p
          className="text-xs p-2 text-white"
          style={{ textShadow: "0 0 3px black" }}
        >
          To complete your registration, please open your email inbox and click
          the verification link we sent you. This will confirm your email
          address and activate your account.
        </p>

        <p
          className="text-xs p-2 text-white"
          style={{ textShadow: "0 0 3px black" }}
        >
          If you can&apos;t find the email, please check your spam or junk
          folder.
        </p>

        <button 
        className="text-white font-bold cursor-pointer"
        onClick={()=> closeNotification(false)}
        >Ok</button>
      </div>
      <div className="blob"></div>
    </div>
  );
}
