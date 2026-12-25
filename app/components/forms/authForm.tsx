"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { emailSignup, emailSignin } from "../../lib/logFunctions";
import EmailNotification from "./emailNotification";
import FormFront from "./formFront";
import FormBack from "./formBack";
import ResetForm from "./resetForm";
import { ErrorBoundary } from "react-error-boundary";
import ErrorCard from "../ui/errorCard";
import { userStore } from "@/app/stateManagement/userState";

type PROPS = {
  openDialog: boolean;
  setDialog: (value: boolean) => void;
};

export default function FormDialog({ openDialog, setDialog }: PROPS) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [load, setLoad] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  const [notification, setNotification] = useState(false);
  const [loadAction, setLoadAction] = useState("No Action Yet waitting!. still need to add one");

  const [openReset, setReset] = useState(false)
  const setAppProccessing = userStore((state)=> state.setAppProcessing)

  const userRef = useRef("");

  const signupEmailRef = useRef("");
  const loginEmailRef = useRef("");

  const signinPasswordRef = useRef("");
  const signupPasswordRef = useRef("");
  const confirmPasswordRef = useRef("");
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleSocialClose = useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setLoad(false);
      setDialog(false);
    }, 1500);
  }, [cancelCloseTimer, setDialog]);

  const clearCredentials = useCallback(() => {
    cancelCloseTimer();
    dialogRef.current?.querySelectorAll("input").forEach((input) => {
      input.value = "";
    });

    userRef.current = "";
    signupEmailRef.current = "";
    loginEmailRef.current = "";
    signinPasswordRef.current = "";
    signupPasswordRef.current = "";
    confirmPasswordRef.current = "";
    setMode("login");
    setNotification(false);
    setLoad(false);
    setLoadAction("");
  }, [cancelCloseTimer]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (openDialog && !dialog.open) dialog.showModal();
    else {
      clearCredentials();
      if (dialog.open) dialog.close();
    }
  }, [openDialog, clearCredentials]);

  useEffect(() => cancelCloseTimer, [cancelCloseTimer]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={cancelCloseTimer}
      onClose={() => {
        clearCredentials();
        setDialog(false);
      }}
      className="auth-dialog fixed inset-0 m-auto w-screen h-screen max-w-none max-h-none bg-green-500 p-0"
      aria-label="Authentication"
    >
      <div className="container">
        {!notification && (
          <form
            className={`form${mode === "signup" ? " form--signup" : ""} bg-black/50`}
            style={{ backdropFilter: "blur(20px)"}}
            onSubmit={async (e) => {
              e.preventDefault();

              try {
                  setAppProccessing(true)
                if (mode === "login") {
                  if (!loginEmailRef.current || !signinPasswordRef.current)
                    throw new Error("Missing input details!.");

                  const nextStep = await emailSignin(
                    loginEmailRef.current,
                    signinPasswordRef.current,
                    setLoad,
                    setLoadAction,
                  );

                  if (nextStep === "dont open Notification") setDialog(false);
                  else setNotification(true);
                } else if (mode === "signup") {
                  //THIS IS signup function body
                  if (signupPasswordRef.current !== confirmPasswordRef.current)
                    throw new Error("Make sure your PASSWORDS MATCH!.");

                  const signupResults = await emailSignup(
                    signupEmailRef.current,
                    signupPasswordRef.current,
                    userRef.current,
                    setLoad,
                    setLoadAction
                  );

                  if(signupResults === "go to login") setMode("login")
                  else setNotification(true)
                }
              } catch (err: unknown) {
                //end of try
                if (mode === "login") {
                  const errMessage =
                    err instanceof Error
                      ? err.message
                      : "unknown Server Error!.";
                  alert(errMessage);
                } else if (mode === "signup") {
                  const errMessage =
                    err instanceof Error
                      ? err.message
                      : "unknown Server Error.";

                  if (errMessage === "Email exist") {
                    alert("User Email already Exist, Try Logging IN!");

                    setMode("login");
                  } else alert(errMessage);
                }
              }
              finally{setAppProccessing(false)}
            }}
          >
            {!openReset ?
            (<FormFront
              mode={mode}
              load={load}
              loginEmailRef={loginEmailRef}
              signinPasswordRef={signinPasswordRef}
              loadAction={loadAction}
              setLoad={setLoad}
              setLoadAction={setLoadAction}
              scheduleSocialClose={scheduleSocialClose}
              setDialog={setDialog}
              setMode={setMode}
              setReset={setReset}
            />)
          :
          (<ResetForm setReset={setReset} />)
          }

            <FormBack
              mode={mode}
              load={load}
              signupEmailRef={signupEmailRef}
              userRef={userRef}
              signupPasswordRef={signupPasswordRef}
              confirmPasswordRef={confirmPasswordRef}
              loadAction={loadAction}
              setMode={setMode}
            />
          </form>
        )}

        {notification && (
          <ErrorBoundary
            fallbackRender={({ error }) => (
              <ErrorCard
                errorMessage={
                  error instanceof Error ? error.message : String(error)
                }
              />
            )}
          >
            <EmailNotification
              email={mode === "login" ? loginEmailRef.current : signupEmailRef.current}
              closeNotification={() => {
              clearCredentials();
              setDialog(false);
              }}
            />
          </ErrorBoundary>
        )}
      </div>
    </dialog>
  );
}
