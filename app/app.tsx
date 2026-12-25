"use client";
import { useState, useRef, useEffect } from "react";
import PdfComponent from "./components/pdfs/pdfSection";
import VideoComponent from "./components/videos/videoSection";
import Footer from "./components/footer";
import CommentSection from "./components/commetSection";
import { Lobster } from "next/font/google";
import { authClient } from "./lib/auth-client";
import NavBar from "./components/navBar";
import FormDialog from "./components/forms/authForm";
import HistoryList from "./components/historyList";
import { getCloudData } from "./lib/stateFunctions";
import { userStore } from "./stateManagement/userState";
import CommentList from "./components/commentList";
import { ErrorBoundary } from "react-error-boundary";
import ErrorDialog from "./components/errorHandlers/errorDialog";

const lobster = Lobster({
  weight: "400",
  subsets: ["latin"],
});

export default function App() {
  const { data: session } = authClient.useSession();
  const setUserLogin = userStore((state) => state.setLoggedIn);

  const setId = userStore((state) => state.setUserId);
  const userIsLoggedIn = userStore((state) => state.userLoggedIn);

  const clear = userStore((state) => state.resetState);
  // const appProccessing = userStore((state) => state.appIsProcessing);

  const [authLoading, setAuthLoading] = useState(false);

  const [pauseBackground, setPauseBackground] = useState(false);
  const [verificationTabOpen, setVerificationTabOpen] = useState(false);

  const [openDialog, setDialog] = useState(false);
  const backgroundVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    if (session && !userIsLoggedIn) {
        
      void getCloudData(setAuthLoading, controller.signal)
      .then(()=>{
      setId(session.user.id); 
      setUserLogin(true)
      })
      .catch((err:unknown)=>{
        console.error(err)
        alert("Login Failed.")
      })
    }

    return () => controller.abort();

  }, [session]);

  useEffect(() => {
    if (!session && userIsLoggedIn) clear();
  }, [session, userIsLoggedIn, clear]);

  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;

    if (pauseBackground) video.pause();
    else video.play();
  }, [pauseBackground]);

  return (
     <ErrorBoundary 
    fallbackRender={({ error }) => (
        <ErrorDialog
          errorMessage={error instanceof Error ? error.message : String(error)}
        />
      )}
    >
    <main
      className={`relative flex flex-col p-0 m-0 w-screen min-h-screen overflow-x-hidden`}
    >
      
      <FormDialog openDialog={openDialog} setDialog={setDialog} />

      {verificationTabOpen && (
        <div
          role="status"
          className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-md bg-white p-4 text-center text-black shadow-lg"
        >
          <p>
            Email verified. You can return to the original tab or close this
            tab.
          </p>
          <button
            className="mt-2 cursor-pointer underline"
            onClick={() => {
              window.close();
              setVerificationTabOpen(false);
            }}
          >
            Close tab
          </button>
        </div>
      )}

      <div className="fixed inset-0 z-0 pointer-events-none">
        <video
          ref={backgroundVideoRef}
          autoPlay
          muted
          loop
          playsInline
          className="block w-full h-full object-cover"
        >
          <source src="/video/aqua_background.mp4" type="video/mp4" />
        </video>
      </div>

      {/* <FormDialog /> */}
      <div className="relative z-10 flex flex-1 flex-col">
        <>
          <NavBar authLoad={authLoading} setDialog={setDialog} />

          <h1
            className={`${lobster.className} text-center mt-10 text-4xl md:text-8xl underline`}
          >
            <span
              className="text-black"
              style={{ textShadow: "0 0 3px white" }}
            >
              Aqua
            </span>
            <span className="text-[cyan]">Convert</span>
          </h1>

          <div className="relative w-full flex flex-col md:flex-row justify-evenly items-start md:mx-0 m-4">
            <PdfComponent />
            <VideoComponent />
          </div>

          <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-4 px-4">
            <CommentSection />
            <HistoryList />
          </div>
          <CommentList />
        </>
      </div>

      <button
        className="fixed inset-0 bg-black/40 opacity-30 hover:opacity-100 w-fit h-fit p-2 m-2 rounded-md z-20 transition-all duration-500 text-sm cursor-pointer"
        onClick={() => setPauseBackground((prev) => !prev)}
      >
        {pauseBackground ? "Play Background" : "Stop Background"}
      </button>
      <Footer />
    </main>
    </ErrorBoundary>

  );
}
