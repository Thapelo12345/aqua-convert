import { useRef, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { authClient } from "@/app/lib/auth-client";
import SphereLoader from "../sphereLoader";
import OTPForm from "./otpForm";

type PROPS = {
  setReset: (value: boolean) => void;
};

export default function ResetForm({ setReset }: PROPS) {

  // This makes sure that the email gets verified once
  const emailVerifiedRef = useRef(false)

  const emailRef = useRef("");
  const [email, setEmail] = useState("");

  const emailTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const passwordTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confirmTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const newPasswordRef = useRef("");
  const [newPassword, setNewPassword] = useState("");

  const cornfirmRef = useRef("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // This will load the whole Form
  const [loadAction, setLoadAction] = useState("No action");
  const [openOPT, setOpenOPT] = useState(false);

  const [code, setCode] = useState("");
  const [load, setLoad] = useState(false);

  // This load is for the small btn's loading
  const [smallLoad, setSmallLoad] = useState(false);
  const [closeResendBtn, setCloseResendBtn] = useState(true);

  const submitCode = async () => {

    if (!email || !code) {
      alert("User Email And OTP code was not FOUND!.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New and confirm password Do Not Match!.");
      return;
    }

    if(emailVerifiedRef.current) setSmallLoad(true)
    
    if(!emailVerifiedRef.current){

      setLoadAction("Verifying OTP code!...");
      setLoad(true);

    try {
      const { error } = await authClient.emailOtp.checkVerificationOtp({
        email,
        type: "forget-password",
        otp: code,
      });

      if (error) throw new Error(error.code);
      
      emailVerifiedRef.current = true

      console.log("Verification was successfully!.");

    } catch (err: unknown) {

      const errMessage =
        err instanceof Error ? err.message : "Code Verification Failed!";

      if (errMessage === "INVALID_OTP") {
        setLoad(false);
        alert("Invalid OTP code. Please check code and try again.");
        return;
      } 
      
      else if (errMessage === "TOO_MANY_ATTEMPTS") {
        setLoad(false);
        alert("Too many attemps please start over!.");

        setCloseResendBtn(false)
        return;
      } 

      else if(errMessage === "OTP_EXPIRED"){
        setLoad(false);
        alert("THE OTP CODE has EXPIRED!. Get a new one and try again.")
        setCloseResendBtn(false)
        return
      }
      
      else {
        setLoad(false);
        setSmallLoad(false)
        alert(errMessage);
        setOpenOPT(false);
        return;
      }
    }
    }//end of if

    setLoadAction("Reseting Password!...");

    try {
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp: code,
        password: newPassword,
      });

      if (error) throw new Error(error.code);

      setLoadAction("Password Reset, was successfull!.");

      setTimeout(() => {
        setLoad(false);
        setSmallLoad(false)
        setOpenOPT(false);

        setReset(false);
        emailVerifiedRef.current = false
      }, 3000);

    } catch (err: unknown) {
      const errMessage =
        err instanceof Error
          ? err.message
          : "Failed to Reset User Password!. try again";

      if (errMessage === "OTP_EXPIRED") {
        setLoad(false);
        setSmallLoad(false)

        alert("The OTP code has expired, Please get a new one. click the Resend button");
        setOpenOPT(true)
        emailVerifiedRef.current = false
        setCloseResendBtn(false);

      } else if (errMessage === "INVALID_OTP") {
        setLoad(false);
        setSmallLoad(false)
        alert("Invalid OTP code. Please check code and try again.");
        
        setOpenOPT(true)
        return;
      } 
      
      else if(errMessage === "PASSWORD_TOO_SHORT"){
        setLoad(false);
        setSmallLoad(false)

        alert("The Password you have Entered is to Short, It must be atleast 8 characters.");
        setOpenOPT(false)
        return;
      }
      else {
        setLoad(false);
        setSmallLoad(false)

        alert(errMessage);
        setOpenOPT(false);
        return;
      }
    }
  }; // end of form submit code function

  return (
    <div 
    className="form_front"
    style={{
      boxShadow: openOPT ? "none" : "inset 2px 2px 10px rgba(0,0,0,1), inset -1px -1px 5px rgba(255, 255, 255, 0.6)"
    }}
    >
      <fieldset className="contents" aria-label="Reset Password">
        {!openOPT && (
          <>
            <h3 className="form_details">Reset Password</h3>

            <input
              className="input"
              type="email"
              placeholder="user email"
              value={email ? email : ""}
              required
              disabled={load}
              onChange={(e) => {
                emailRef.current = e.target.value;

                if (emailTimeout.current) {
                  clearTimeout(emailTimeout.current);
                }

                emailTimeout.current = setTimeout(() => {
                  setEmail(emailRef.current);
                }, 1500);
              }}
            />

            <input
              type="password"
              className="input"
              placeholder="New Password"
              required
              disabled={load}
              onChange={(e) => {
                newPasswordRef.current = e.target.value;

                if (passwordTimeout.current)
                  clearTimeout(passwordTimeout.current);
                setNewPassword(newPasswordRef.current);
              }}
            />

            <input
              type="password"
              className="input"
              placeholder="Confirm Password"
              required
              disabled={load}
              onChange={(e) => {
                cornfirmRef.current = e.target.value;

                if (confirmTimeout.current)
                  clearTimeout(confirmTimeout.current);
                setConfirmPassword(cornfirmRef.current);
              }}
            />

            {!smallLoad ? (
              <div className="flex flex-row items-start justify-between w-full">
                <button
                  className="btn"
                  // This btn sends the confirmation code first
                  onClick={async () => {
                    if(emailVerifiedRef.current){
                      await submitCode()
                      return
                    }

                    if (!email) {
                      alert("User Email not FOUND!.");
                      return;
                    }

                    setLoadAction(`Sending OTP code to: ${email}`);
                    setSmallLoad(true);

                    const { error } = await authClient.emailOtp.requestPasswordReset({ email });
                    setSmallLoad(false);

                    if (error) {
                      alert("Failed To Send Verification Email!.");
                      return;
                    }

                    setOpenOPT(true);
                  }}
                >
                  submit
                </button>

                <button 
                className="btn" 
                onClick={() => {
                 emailVerifiedRef.current = false
                  setReset(false)
                  }}>
                  close
                </button>
              </div>
            ) : (
              <SphereLoader loaderAction={loadAction} loaderSize="small" />
            )}
          </>
        )}

        {openOPT && !load && (
          <div>
            <button
              className="ml-auto cursor-pointer"
              disabled={load}
              onClick={async () => setOpenOPT(false)}
            >
              <XMarkIcon className="text-white w-5 h-5" />
            </button>

            <OTPForm
              code={code}
              email={email}
              // formAction={formSubmit}
              submitCode={submitCode}
              getCode={setCode}
              closeResendBtn={closeResendBtn} // this is a boolean value the tells the component to open or close the resend a verification email
              setCloseResendBtn={setCloseResendBtn} // This changes the boolean value to change or resend verification btn
            />
          </div>
        )}

        {openOPT && load && (
          <SphereLoader loaderAction={loadAction} loaderSize="medium" />
        )}
      </fieldset>
    </div>
  );
}
