import { RefObject } from "react";
import { authClient } from "../../lib/auth-client";
import Image from "next/image";
import SphereLoader from "../sphereLoader";

type PROPS = {
  mode: "login" | "signup";
  load: boolean;
  loginEmailRef: RefObject<string | null>;
  signinPasswordRef: RefObject<string | null>;
  loadAction: string;
  setLoad: (value: boolean) => void;
  setLoadAction: (value: string)=> void;
  scheduleSocialClose: ()=> void;
  setDialog: (value: boolean)=> void;
  setMode: (value: "login" | "signup")=> void;
  setReset: (value: boolean)=> void;
};
export default function FormFront({
  mode,
  load,
  loginEmailRef,
  signinPasswordRef,
  loadAction,
  setLoad,
  setLoadAction,
  scheduleSocialClose,
  setDialog,
  setMode,
  setReset,
}: PROPS) {
  return (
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
                  alert(
                    `Facebook Login or Signup Failed!:\n ${result.error.message}`,
                  );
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
                const { error } = await authClient.signIn.social({
                  provider: "google",
                  callbackURL: "/",
                });

                if (error) {
                  setLoad(false);
                  alert(
                    `Google Login or Signup Failed!:\n ${result.error.message}`,
                  );
                  return;
                }

                debugger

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
          <SphereLoader 
          loaderAction={loadAction}
          loaderSize="small"
          />
        )}
        {/* TODO: forgot password button password */}
        <button
          type="button"
          className="text-blue-500 font-bold text-sm underline cursor-pointer"
          onClick={()=> setReset(true)}
        >
          Forgot password?
        </button>
      </fieldset>
    </div>
  );
}
