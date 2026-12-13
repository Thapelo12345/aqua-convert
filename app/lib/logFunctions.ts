import { authClient } from "./auth-client";

async function emailSignup(
  email: string,
  password: string,
  name: string,
  setLoadAction: (value: string) => void,
) {
  setLoadAction("Loading New User...");

  const { error } = await authClient.signUp.email({
    email,
    password,
    name, // Required by default in Better Auth
    callbackURL: "/?verified=true", // Optional: redirect URL after successful signup
  });

  if (error) {throw new Error(error.message);}
}

async function emailSignin(email: string, password: string) {
  const { error } = await authClient.signIn.email({
    email,
    password,
    callbackURL: "/",
    rememberMe: true,
  });

  if (error) throw new Error(error.message);
}

export { emailSignup, emailSignin };
