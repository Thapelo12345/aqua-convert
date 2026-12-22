import { authClient } from "./auth-client";

async function emailSignup(
  email: string,
  password: string,
  name: string,
  setLoad: (value: boolean)=> void,
  setLoadAction: (value: string)=> void,
) {

  setLoadAction("Checking user Credentials.")
  setLoad(true)

  // first check if mongodb has the email before signing up a new user
  const cloudEmail = await fetch("/api/user-email-exist",{
    method:"POST",
    headers: {"Content-Type" : "application/json"},
    body: JSON.stringify({ userEmail: email })
  })

  if(!cloudEmail.ok) throw new Error("Fail to Connect to Server!.")
    const cloudData = await cloudEmail.json()

  if(cloudData.message === "Email not Found" && cloudData.message === "Email exist")
    throw new Error(cloudData.message)

  if(cloudData.message === "Email exist"){
    alert("User Email already Exist, Just Login!.")
    setLoad(false)
    return "go to login"
  }

setLoadAction("Signing up user!..")
  const { error } = await authClient.signUp.email({
    email,
    password,
    name, // Required by default in Better Auth
    callbackURL: "/?verified=true", // Optional: redirect URL after successful signup
  });

  if(error) {
    setLoad(false)
    throw new Error(error.message)
  }

  setLoad(false)
  return "open code input"
  // setMode("login")
}//end of email signup

async function emailSignin(
  email: string, 
  password: string,
  setLoad: (value: boolean)=> void,
  setLoadAction: (value: string)=> void,
  // setNotification: (value: boolean)=> void,
) {

  const { error } = await authClient.signIn.email({
    email,
    password,
    callbackURL: "/",
    rememberMe: true,
  });

  if (error){
    if(error?.code === "EMAIL_NOT_VERIFIED"){
      //  need to check if email is verified
      alert("User Email Not Verified, Please your email first.")
      setLoadAction("Sending OTP CODE!.");
      setLoad(true)

      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });

      if (error) {

        console.error(error?.code)
        setLoad(false)
        throw new Error("Failed to Send Verificarion Email!.");
      }

      setLoad(false)
      return "open Notification"

    }//end of if

     else throw new Error(error.message);
    }

    return "dont open Notification"
}//end of email signin

export { emailSignup, emailSignin };
