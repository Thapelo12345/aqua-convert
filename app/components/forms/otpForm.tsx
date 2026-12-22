"use client";
import { type ChangeEvent, type KeyboardEvent, type ClipboardEvent, useRef } from "react";
import { authClient } from "../../lib/auth-client";

type PROPS = {
  code: string;
  email: string;
  // formAction: (event: FormEvent<HTMLFormElement>) => void;
  submitCode: ()=> Promise<void>;
  getCode: (value: string) => void;
  closeResendBtn: boolean;
  setCloseResendBtn: (value: boolean) => void;
  closeCodeForm?: (value: false)=> void;
};

const OTP_LENGTH = 4;

export default function OTPForm({
  code,
  email,
  submitCode,
  getCode,
  closeResendBtn,// this is boolean that tells the form to open or close the resend verification button
  setCloseResendBtn,//this opens and closes the resend email verification
  closeCodeForm,// this will close the code form
}: PROPS) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const focusInput = (index: number) => {
    inputRefs.current[index]?.focus();
  };

  // Build a fixed-length array of digits from the code string
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => code[i] ?? "");

  const updateDigit = (index: number, value: string) => {
    const next = [...digits];
    next[index] = value;
    getCode(next.join(""));
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value.replace(/\D/g, "");
    if (!value) return;

    // Take only the last typed digit (handles overwriting a filled input)
    updateDigit(index, value.slice(-1));

    if (index < OTP_LENGTH - 1) focusInput(index + 1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      e.preventDefault();

      if (digits[index]) {
        // Current box has a digit: clear it
        updateDigit(index, "");
      } else if (index > 0) {
        // Current box empty: go back and clear the previous one
        updateDigit(index - 1, "");
        focusInput(index - 1);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      focusInput(index - 1);
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      focusInput(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (pasted.length !== OTP_LENGTH) {
      alert("Requires 4 digit code!");
      return;
    }

    getCode(pasted);
    focusInput(OTP_LENGTH - 1);
  };

  return (
    // <form className="form2" onSubmit={(event) => formAction(event)}>
      <div className="form2">
      <div className="content2 p-2">
        <p style={{ textAlign: "center" }}>OTP Verification</p>

        <p className="m-2 text-xs">
          <small>
            Open your email account and copy the <strong>Verification code</strong>
          </small>
        </p>

        <div className="inp">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              className="input2"
              value={digit}
              maxLength={1}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              autoFocus={index === 0}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>

        <button 
        className="cursor-pointer"
        onClick={async ()=>{
          // TODO: I need to add some code to close the form
          await submitCode()

          if(closeCodeForm) closeCodeForm(false)
        }}
        >Verify</button>

        <button
          type="button"
          disabled={closeResendBtn}
          onClick={async () => {

            const { error } = await authClient.emailOtp.sendVerificationOtp({
              email,
              type: "email-verification",
            });

            if (error) {
              alert(error.message ?? "Failed to resend verification email.");
              return
            }
            setCloseResendBtn(true);
          }}
        >
          Resend
        </button>

        <svg className="svg2" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <path
            fill="#4073ff"
            d="M56.8,-23.9C61.7,-3.2,45.7,18.8,26.5,31.7C7.2,44.6,-15.2,48.2,-35.5,36.5C-55.8,24.7,-73.9,-2.6,-67.6,-25.2C-61.3,-47.7,-30.6,-65.6,-2.4,-64.8C25.9,-64.1,51.8,-44.7,56.8,-23.9Z"
            transform="translate(100 100)"
            className="path2"
          />
        </svg>
      </div>
    {/* </form> */}
    </div>
  );
}