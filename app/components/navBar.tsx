"use client";
import SmallerLoader from "./smallerLoader";
import LogInBtn from "./ui/logBtn";
import { userStore } from "../stateManagement/userState";
import { Quicksand } from "next/font/google";
import { motion } from "framer-motion";

const quicksand = Quicksand({
  weight: "400",
  subsets: ["latin"],
});

type PROPS = {
  authLoad: boolean;
  setDialog: (value: boolean) => void;
};

export default function NavBar({ authLoad, setDialog }: PROPS) {
  const userIsLoggedIn = userStore((state) => state.userLoggedIn);
  const userName = userStore((state)=> state.name)

  return (
    <div className="mt-5 md:mt-0">
      <nav className="flex flex-row items-end gap-3 justify-end py-4 px-4 w-full h-full">
        {!authLoad && (
          <div className="flex flex-row text-sm items-center justify-center">
            {!authLoad && userIsLoggedIn &&  userName !== "" && (
              <div className="overflow-hidden">
                <motion.h6
                  className={`${quicksand.className} text-xs md:text-sm mx-4 font-extrabold`}
                  style={{textShadow: "0 0 3px black, 0.5px 0.5px 2px cyan"}}
                  initial={{
                    x: 200,
                  }}
                  animate={{ x: 0 }}
                  transition={{
                    duration: 1,
                    delay: 2,
                  }}
                >
                  {userName.toUpperCase()}
                </motion.h6>
              </div>
            )}
            <LogInBtn btnAction={() => setDialog(true)} />
          </div>
        )}
        {authLoad && <SmallerLoader />}
      </nav>
    </div>
  );
}
