"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { emailSignup, emailSignin } from "../lib/logFunctions";
import { authClient } from "../lib/auth-client";
import Image from "next/image";
import { Atom } from "react-loading-indicators";
import EmailNotification from "./emailNotification";

type PROPS = {
  openDialog: boolean;
  setDialog: (value: boolean) => void;
};

export default function FormDialog({ openDialog, setDialog }: PROPS) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [load, setLoad] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  const [notification, setNotification] = useState(false);
  const [loadAction, setLoadAction] = useState("");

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
            className={`form${mode === "signup" ? " form--signup" : ""}`}
            onSubmit={async (e) => {
              e.preventDefault();

              setLoad(true);
              setLoadAction("Logging in");

              try {
                if (mode === "login") {
                  if (!loginEmailRef.current || !signinPasswordRef.current)
                    throw new Error("Missing input details!.");

                  await emailSignin(
                    loginEmailRef.current,
                    signinPasswordRef.current,
                  );

                  setDialog(false);
                } else if (mode === "signup") {
                  //THIS IS signup function body
                  if (signupPasswordRef.current !== confirmPasswordRef.current)
                    throw new Error("Make sure your PASSWORDS MATCH!.");

                    await emailSignup(
                    signupEmailRef.current,
                    signupPasswordRef.current,
                    userRef.current,
                    setLoadAction,
                  );

                  setTimeout(() => {
                    setLoad(false);
                  }, 1200);

                  setNotification(true);
                  setMode("login");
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
              } finally {
                setLoad(false);
              }
            }}
          >
            <div className="form_front">
              <fieldset
                className="contents"
                disabled={mode !== "login"}
                aria-label="Login"
              >
                <div className="form_details">Login</div>

                <input
                  className="input"
                  type="email"
                  placeholder="user email"
                  required={mode === "login"}
                  disabled={load}
                  onChange={(e) => (loginEmailRef.current = e.target.value)}
                />

                <input
                  type="password"
                  className="input"
                  placeholder="Password"
                  required={mode === "login"}
                  disabled={load}
                  onChange={(e) => (signinPasswordRef.current = e.target.value)}
                />

                {/* social media btn */}
                <p className="text-xs text-center text-white">
                  <small>Login with social media</small>
                </p>
                <div className="flex flex-row w-full items-center justify-evenly">

                  {/* This is the Facebook login btn */}
                  <button
                   aria-label="Continue with Facebook"
                    className="cursor-pointer"
                    type="button"
                    disabled={load}
                    onClick={async () => {
                      setLoad(true);
                      setLoadAction("Logging in");
                      try {
                        const result = await authClient.signIn.social({
                          provider: "facebook",
                          callbackURL: "/",
                        });
                        if (result.error) {
                          setLoad(false);
                          alert(`Facebook Login or Signup Failed!:\n ${result.error.message}`);
                          return;
                        }
                        scheduleSocialClose();
                      } catch (err: unknown) {
                        setLoad(false);
                        alert(
                          `Facebbok Login or Signup Failed!:\n ${err instanceof Error ? err.message : "unknow Auth Error"}`,
                        );
                      }
                    }}
                  >
                    <Image
                      src="/icons/facebook.png"
                      alt="Video preview"
                      width={30}
                      height={10}
                      unoptimized
                    />
                  </button>

                  {/* This is the Google btn */}
                  <button
                    aria-label="Continue with Google"
                    className="cursor-pointer"
                    type="button"
                    disabled={load}
                    onClick={async () => {
                      setLoad(true);
                      setLoadAction("Logging in");

                      try {
                        const result = await authClient.signIn.social({
                          provider: "google",
                          callbackURL: "/",
                        });

                        if (result.error) {
                          setLoad(false);
                          alert(`Google Login or Signup Failed!:\n ${result.error.message}`);
                          return;
                        }
                        scheduleSocialClose();
                      } catch (err: unknown) {
                        setLoad(false);
                        alert(
                          `Google Login or Signup Failed!:\n ${err instanceof Error ? err.message : "unknow Auth Error"}`,
                        );
                      }
                    }}
                  >
                    <Image
                      src="/icons/google.png"
                      alt="Video preview"
                      width={30}
                      height={0}
                      unoptimized
                    />
                  </button>
                </div>

                {/* login and close btn */}
                {!load ? (
                  <>
                    <div className="w-full flex flex-row justify-between">
                      <button type="submit" disabled={load} className="btn">
                        Login
                      </button>
                      <button
                        type="button"
                        disabled={load}
                        className="btn"
                        onClick={() => setDialog(false)}
                      >
                        Close
                      </button>
                    </div>

                    <span className="switch">
                      Don&apos;t have an account?{" "}
                      <button
                        type="button"
                        disabled={load}
                        className="signup_tog mx-2"
                        onClick={() => setMode("signup")}
                      >
                        Sign Up
                      </button>
                    </span>
                  </>
                ) : (
                  <Atom
                    color={[
                      "#E4F5F6",
                      "#baf057",
                      "#6dff00",
                      "#3437e6",
                      "#9200ff",
                      "#00ecff",
                    ]}
                    text={loadAction}
                    size="small"
                    textColor="White"
                    style={{ fontSize: "10px" }}
                  />
                )}
              </fieldset>
            </div>

            <div className="form_back">
              <fieldset
                className="contents"
                disabled={mode !== "signup"}
                aria-label="Sign Up"
              >
                <div className="form_details">SignUp</div>

                <input
                  type="email"
                  className="input"
                  placeholder="Email"
                  required={mode === "signup"}
                  disabled={load}
                  onChange={(e) => (signupEmailRef.current = e.target.value)}
                />

                <input
                  type="text"
                  className="input"
                  placeholder="Username"
                  required={mode === "signup"}
                  disabled={load}
                  onChange={(e) => (userRef.current = e.target.value)}
                />

                <input
                  type="password"
                  className="input"
                  placeholder="Password"
                  required={mode === "signup"}
                  disabled={load}
                  onChange={(e) => (signupPasswordRef.current = e.target.value)}
                />

                <input
                  type="password"
                  className="input"
                  placeholder="Confirm Password"
                  required={mode === "signup"}
                  disabled={load}
                  onChange={(e) => (confirmPasswordRef.current = e.target.value)}
                />

                {!load ? (
                  <>
                    <button
                      type="submit"
                      disabled={load}
                      className="btn cursor-pointer"
                    >
                      Signup
                    </button>

                    <span className="switch">
                      Already have an account?{" "}
                      <button
                        type="button"
                        disabled={load}
                        className="signup_tog mx-2"
                        onClick={() => setMode("login")}
                      >
                        Sign In
                      </button>
                    </span>
                  </>
                ) : (
                  <Atom
                    color={[
                      "#E4F5F6",
                      "#baf057",
                      "#6dff00",
                      "#3437e6",
                      "#9200ff",
                      "#00ecff",
                    ]}
                    text={loadAction}
                    size="small"
                    textColor="White"
                    style={{ fontSize: "10px" }}
                  />
                )}
              </fieldset>
            </div>
          </form>
        )}

        {notification && (
          <EmailNotification
            closeNotification={() => {
            clearCredentials();
            setDialog(false);
            }}
          />
        )}
      </div>
    </dialog>
  );
}
