"use client";
import { useState, useEffect, useRef } from "react";
import { UserCircleIcon } from "@heroicons/react/24/outline";
import { userStore } from "@/app/stateManagement/userState";
import Image from "next/image";
import {
  TrashIcon,
  ArrowLeftEndOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { authClient } from "@/app/lib/auth-client";
import SmallerLoader from "../smallerLoader";

type PROP = { btnAction: () => void };

export default function LogInBtn({ btnAction }: PROP) {
  const userIsLoggedIn = userStore((state) => state.userLoggedIn);
  const userImage = userStore((state) => state.userAvatarUrl);

  const closeOpenMenu = useRef<HTMLButtonElement>(null)
  const clearApp = userStore((state)=> state.resetState)

  const appProccessing = userStore((state) => state.appIsProcessing);
  const setAppProccessing = userStore((state) => state.setAppProcessing);

  const [load, setLoad] = useState(false)
  const [userIsLoggingOut, setUserLoggingout] = useState(false);

  useEffect(() => {
  const handleClick = (e: MouseEvent) => {
    // let the toggle button handle its own clicks
    if (closeOpenMenu.current?.contains(e.target as Node)) return;
    setUserLoggingout(false);
  };

  // `true` = capture phase, so it still runs if an element calls stopPropagation()
  document.addEventListener("click", handleClick, true);
  return () => document.removeEventListener("click", handleClick, true);
}, []);

useEffect(()=>{},[])

  return (
    <div className="relative">
      {!load ? (
        <button
        ref={closeOpenMenu}
        className="btn-124"
        disabled={appProccessing}
        onClick={async () => {
          if (!userIsLoggedIn) btnAction();
          else {
            setUserLoggingout(!userIsLoggingOut);
          }
        }}
      >
        {userIsLoggedIn ? "LOGOUT" : "LOGIN"}

        {userIsLoggedIn && (
          <div className="border border-white mx-1.5 not-last:w-[50%] h-[50%] min-w-3 max-w-5 min-h-3 max-h-5 rounded-full overflow-hidden">
            <Image
              src={userImage === "" ? "/icons/default-icon.jpg" : userImage}
              alt="user icon preview"
              width={40}
              height={40}
              unoptimized
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
        {!userIsLoggedIn && (
          <UserCircleIcon className="font-extrabold text-white w-[40%] h-[40%] min-w-3 max-w-5 min-h-3 max-h-5 mx-1" />
        )}
      </button>)
    : 
    (<SmallerLoader />)
    }
      
      <div
        className={`absolute right-0 top-8 p-2 z-40 overflow-hidden transition-all duration-500`}
        inert={!userIsLoggingOut}
        aria-hidden={!userIsLoggingOut}
        style={{
          opacity: userIsLoggingOut ? 1 : 0,
          height: userIsLoggingOut ? "6.25rem" : "0",
        }}
      >
        <menu
          className="flex flex-col items-start justify-evenly w-40 rounded-md"
          style={{ backdropFilter: "blur(10px)" }}
        >
          <button
            className="flex flex-row gap-2 text-[cyan] text-[0.7rem] p-2 px-4 m-0.5 rounded-md cursor-pointer"
            onClick={async () => {
              try {
                setAppProccessing(true);
                setUserLoggingout(false)
                setLoad(true)
                await authClient.signOut();

              } catch (err: unknown) {
                const errMessage =
                  err instanceof Error ? err.message : "Failed to Log out.";
                alert(errMessage);
              } finally {
                setAppProccessing(false);
                setLoad(false)
              }
            }}
          >
            <ArrowLeftEndOnRectangleIcon className="w-4 h-4" />
            Logout
          </button>

          <button 
          className="flex flex-row gap-2 text-[0.7rem] font-bold text-red-500 p-2 px-4 m-0.5 rounded-md cursor-pointer"
          onClick={async()=>{
            setUserLoggingout(false)
            try{
              setLoad(true)
              setAppProccessing(true)
              
              const { error } = await authClient.deleteUser()
                
              if(error) {
                if (error.code?.startsWith("SESSION_EXPIRED")) {
                  alert("The Session has expired. You will be Logged out, Please signin and try again!.")
                  await authClient.signOut();
                  return
                }
                else throw new Error(error.code)
              }
              clearApp()
            }
            catch(err: unknown){
              const errMessage = err instanceof Error ? err.message : "Failed to delete Account."
              alert(errMessage)
            }
            finally{
            setLoad(false)
            setAppProccessing(false)
            }
          }}
          >
            <TrashIcon className="font-extrabold w-4 h-4" />
            Delete acount
          </button>
        </menu>
      </div>
    </div>
  );
}
