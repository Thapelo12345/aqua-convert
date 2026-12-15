"use client";
import { UserCircleIcon } from "@heroicons/react/24/outline";
import { userStore } from "@/app/stateManagement/userState";
import Image from "next/image";
import { authClient } from "@/app/lib/auth-client";

type PROP = { btnAction: () => void };

export default function LogInBtn({ btnAction }: PROP) {
  const userIsLoggedIn = userStore((state) => state.userLoggedIn);
  const userImage = userStore((state) => state.userAvatarUrl);

  return (
    <button
      className="btn-124"
      onClick={async () => {
        if (!userIsLoggedIn) btnAction();
        else await authClient.signOut();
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
    </button>
  );
}
