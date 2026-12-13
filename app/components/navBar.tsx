"use client"
import LogoutButton from "./ui/logoutButton";
import { userStore } from "../stateManagement/userState";
import Image from "next/image";
import SmallerLoader from "./smallerLoader";
import LogInBtn from "./ui/logBtn";

type PROPS = {
  authLoad: boolean;
   setDialog: (value: boolean) => void;
  };

export default function NavBar({ authLoad, setDialog }: PROPS) {
const loggedIn = userStore((state)=> state.userLoggedIn)
const userAvatar = userStore((state)=> state.userAvatarUrl)
const userName = userStore((state)=> state.name)

  return (
    <div className="mt-5 md:mt-0">
      <nav 
      className="flex flex-row items-end gap-3 justify-end py-4 px-4 w-full h-full"
      >
        
        {(!loggedIn && !authLoad) && (
         <LogInBtn btnAction={()=> setDialog(true)}/>
        )}

        {(loggedIn && !authLoad) && (
          <div className="group flex flex-row items-center justify-center gap-4">
            <h6 className="text-sm group-hover:hidden text-white transintion-all duration-700">{userName}</h6>
            <div 
            className="border-2 border-white rounded-full overflow-hidden"
            style={{boxShadow: "inset 1.5px 1.5px 5px black, inset -1.5px -1.5px 5px black"}}
            >

            <Image
            src={userAvatar || "/icons/default-icon.jpg"}
            alt="user Photo"
            width={30}
            height={10}
            unoptimized
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            />
            </div>
          <LogoutButton />
          </div>
        )}

          {authLoad && <SmallerLoader />}
      </nav>
    </div>
  );
}
