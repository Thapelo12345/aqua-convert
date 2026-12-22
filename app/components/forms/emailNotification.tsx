"use client";
import { useState } from "react";
import OTPForm from "./otpForm";
import SphereLoader from "../sphereLoader";
import { authClient } from "../../lib/auth-client";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { useErrorBoundary } from "react-error-boundary";

type PROP = {
  closeNotification: () => void;
  email: string;
};
export default function EmailNotification({ closeNotification, email }: PROP) {
  const { showBoundary } = useErrorBoundary();

  const [code, setCode] = useState("");
  const [load, setLoad] = useState(false);

  // THIS CLOSES the opt form
  const [closeResend, setCloseResend] = useState(true);
  const [actionLoad, setActionLoad] = useState("");

  // This function gets verification code for the signup process
  const submitCode = async () => {
    
    try {
      if(!email) throw new Error("User Email Not FOUND!.")

      if (!code && code.length !== 4) {
        alert("The Code Should Have 4 Digits!.");
        return;
      }

      setLoad(true);
      setActionLoad("Verifying Email And LoggingIn!.");

      const { error } = await authClient.emailOtp.verifyEmail({
        email,
        otp: code,
      });

      if (error) {
        if (error.code === "OTP_EXPIRED") {
          setLoad(false);
          alert("This code has expired. Please request a new one.");
          setCloseResend(false);
          return;
        }
         else if (error.code === "INVALID_OTP") {
          setLoad(false);
          alert(
            "That code you have entered is incorrect. Please Check the code and try again.",
          );
          setCloseResend(false);
          return;
        }
        
        else if (error.code === "TOO_MANY_ATTEMPTS") {
          setLoad(false);
          alert("Too many incorrect attempts. Please request a new code.");
          setCloseResend(false);
          return;
        } else {
    
          setLoad(false);
          closeNotification();

          throw new Error(
            error.message ??
              "Something went wrong. Failed to create user, Refresh tab and try again.",
          );
        }
      }

      setLoad(false);
      closeNotification();

    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "Failed to verify Email!.";
      console.error(errMessage);
      showBoundary(err);
    }
  };

  return (
    <div>

      {!load ? (
        <>
        {/* This button Closes auth Dialog  */}
        <button
          className="ml-auto cursor-pointer"
          onClick={async () => {
            setLoad(false);
            closeNotification();
          }}
        >
          <XMarkIcon className="text-white w-5 h-5" />
        </button>

        <OTPForm
          code={code}
          email={email}
          // formAction={formSubmit}
          submitCode={submitCode}
          getCode={setCode}
          closeResendBtn={closeResend}
          setCloseResendBtn={setCloseResend}
        />
        </>
        
      ) : (
        <SphereLoader 
        loaderAction={actionLoad}
        loaderSize="medium"
        />
      )}
    </div>
  );
}
