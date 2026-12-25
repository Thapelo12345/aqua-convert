import { RefObject } from "react";
import SphereLoader from "../sphereLoader";

type PROPS = {
mode: "login" | "signup";
load: boolean;
signupEmailRef: RefObject<string | null>;
userRef: RefObject<string | null>;
signupPasswordRef: RefObject<string | null>;
confirmPasswordRef: RefObject<string | null>;
loadAction: string;
setMode: (value: "login" | "signup")=> void;
}
export default function FormBack({
mode,
load,
signupEmailRef,
userRef,
signupPasswordRef,
confirmPasswordRef,
loadAction,
setMode
}:PROPS) {
  return (
    <div className="form_back"
    style={{ backdropFilter: "blur(20px)"}}
    >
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
          <SphereLoader 
          loaderAction={loadAction}
          loaderSize="small"
          />
        )}
      </fieldset>
    </div>
  );
}
