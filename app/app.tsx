"use client";
import { useState, useRef, useEffect } from "react";
import PdfComponent from "./components/pdfs/pdfSection";
import VideoComponent from "./components/videos/videoSection";
import Footer from "./components/footer";
import CommentSection from "./components/commetSection";
import { Lobster } from "next/font/google";
import { authClient } from "./lib/auth-client";
import NavBar from "./components/navBar";
import FormDialog from "./components/authForm";
import HistoryList from "./components/historyList";
import { getCloudData } from "./lib/stateFunctions";
import { userStore } from "./stateManagement/userState";
import CommentList from "./components/commentList";

const lobster = Lobster({
  weight: "400",
  subsets: ["latin"],
});

export default function App() {
  const { data: session, refetch } = authClient.useSession();
  const setUserLogin = userStore((state) => state.setLoggedIn);

  const setId = userStore((state) => state.setUserId);
  const userIsLoggedIn = userStore((state) => state.userLoggedIn);

  const clear = userStore((state) => state.resetState);

  const [authLoading, setAuthLoading] = useState(false);

  const [pauseBackground, setPauseBackground] = useState(false);
  const [verificationTabOpen, setVerificationTabOpen] = useState(false);

  const [openDialog, setDialog] = useState(false);
  const backgroundVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    if (session && !userIsLoggedIn) {
      setId(session.user.id);
      void getCloudData(setAuthLoading, controller.signal);
      setUserLogin(true);
    }

    // this checks if the the is no session and if user has been loggedIn
    else if (!session && userIsLoggedIn) clear();

    return () => {
      controller.abort();
      clear();
    };
  }, [session, setUserLogin, clear, setId]);

  // Verification callbacks can notify the original tab even before a session loads.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") !== "true") return;

    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("auth");
      channel.postMessage("email-verified");
      channel.close();
    }

    // clean the URL so this doesn't re-run
    window.history.replaceState({}, "", "/");

    window.setTimeout(() => {
      window.close();
      if (!window.closed) setVerificationTabOpen(true);
    }, 500);
  }, []);

  // ORIGINAL TAB: listen and refresh the session
  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("auth");

    channel.onmessage = (e) => {
      if (e.data === "email-verified") {
        void refetch();
        setDialog(false);
      }
    };

    return () => channel.close();
  }, [refetch]);

  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;

    if (pauseBackground) video.pause();
    else video.play();
  }, [pauseBackground]);

  return (
    <main className="relative flex flex-col p-0 m-0 w-screen min-h-screen overflow-x-hidden">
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
  );
}
