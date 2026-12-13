"use client";
import { useState, useRef } from "react";
import InputComponent from "../ui/inputComponent";
import { Atom } from "react-loading-indicators";
import { ConvertVideo } from "../../lib/videoFunctions";
import { MAX_VIDEO_INPUT_BYTES } from "../../lib/videoLimits";
import Button from "../ui/button";
import Loader from "../loader";
import { userStore } from "@/app/stateManagement/userState";
import CancelProcessBtn from "../ui/cancelProcessBtn";
import { addNewHistoryItem } from "@/app/lib/addHistoryItems";

export default function VideoComponent() {
  const conversionControllerRef = useRef<AbortController | null>(null);

  const userIsLoggedIn = userStore((state) => state.userLoggedIn);
  const proccessing = userStore((state)=> state.appIsProcessing)

  const startProcessing = userStore((state) => state.setAppProcessing);
  const [videoProcessing, setVideoProcessing] = useState(false)

  const [mediaClear, setClear] = useState(false);

  const [videoFile, setVideoFile] = useState<null | File>(null);
  const [outputFormat, setFormat] = useState("mp4");

  const [videoImageUrl, setVideoImageUrl] = useState("");
  const [load, setLoad] = useState(false);

  const [loadBar, setLoadBar] = useState(false);
  const [loadAction, setLoadAction] = useState("No Process Runing");
  const [loadPercentage, setLoadPercentage] = useState(0);

  return (
    <div className="flex flex-col items-start">
      <div className="w-full lg:w-auto flex flex-col lg:flex-row">
        <InputComponent
          inputType="media"
          mediaClear={mediaClear}
          setClear={setClear}
          selectedVideo={videoFile}
          setFileInput={setVideoFile}
          videoImageUrl={videoImageUrl}
          setVideoImageUrl={setVideoImageUrl}
        />

        <div className="flex flex-col items-center gap-1">
          <div className="flex flex-row gap-0.5">
            <Button
              buttonText="Convert"
              load={load}
              buttonAction={async () => {
                if (load || videoFile === null) return;

                if (videoFile.size > MAX_VIDEO_INPUT_BYTES) {
                  alert("Video file exceeds the 512 MiB conversion limit.");
                  return;
                }

                // Check current video format if it matches the output needed
                if (videoFile?.type.split("/")[1] === outputFormat) {
                  alert(
                    `Can not convert video format to same Format!...\n ${outputFormat} To ${outputFormat}`,
                  );
                  return;
                }

                const controller = new AbortController();
                conversionControllerRef.current = controller;
                let videoDownloaded = false;
                try {
                  startProcessing(true);
                  setVideoProcessing(true)
                  setLoadPercentage(0);
                  setLoadBar(true);
                  setLoad(true);
                  startProcessing(true);

                await ConvertVideo(
                  controller.signal,
                  videoFile,
                  outputFormat,
                  setLoadPercentage,
                  setLoadAction,
                );
                videoDownloaded = true;

                await addNewHistoryItem([videoFile])

                setVideoFile(null);
                setClear(true);
                setLoadBar(false);
                setLoad(false);

                } catch (err: unknown) {

                  const errMessage = err instanceof Error ? err.message : "Unknown FFmpeg Error!";
                  if (err instanceof Error && err.name === "AbortError" && err.message === "Video conversion was cancelled.") {
                    setVideoFile(null);
                    setClear(true);
                    setLoadBar(false);
                    setLoad(false);
                  }

                  if ( videoDownloaded && err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError")) {
                  console.log("This is the next Error:\n", errMessage);
                  }
                  
                else {alert(errMessage);}
                } finally {
                  if (conversionControllerRef.current === controller) {
                    conversionControllerRef.current = null;
                  }
                  startProcessing(false);
                  setVideoProcessing(false)
                  setFormat("mp4")
                }
              }} //end of click function
            />

            <Button
              buttonText="Clear"
              buttonAction={async () => {
                setFormat("mp4");
                setVideoFile(null);
                setClear(true);
              }}
            />

            {(proccessing && videoProcessing) && (
              <CancelProcessBtn
                btnAction={() => conversionControllerRef.current?.abort()}
              />
            )}
          </div>

          <label
            className="text-sm"
            htmlFor="video-output-format"
            style={{ textShadow: "0 0 3px black" }}
          >
            Output format
          </label>
          <select
            id="video-output-format"
            className="format-select"
            data-format={outputFormat}
            style={{ textShadow: "0 0 3px black" }}
            value={outputFormat}
            disabled={proccessing || !userIsLoggedIn ? true : false}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option className="options" value="mp4">
              MP4
            </option>
            <option className="options" value="mov">
              MOV
            </option>
            <option className="options" value="mkv">
              MKV
            </option>
            <option className="options" value="webm">
              WEBM
            </option>
            <option className="options" value="ogg">
              OGG
            </option>
            {/* <option className="options" value="avi">
              AVI
            </option> */}
            <option className="options" value="flv">
              FLV
            </option>

            <option className="options" value="3gp">
              3GP
            </option>
          </select>
        </div>
      </div>

      <div className="load-section">
        {load && (
          <Atom
            color={[
              "#E4F5F6",
              "#baf057",
              "#6dff00",
              "#3437e6",
              "#9200ff",
              "#00ecff",
            ]}
            text={loadAction}
            textColor="White"
          />
        )}
        {loadBar && <Loader percentage={loadPercentage} />}
      </div>
    </div>
  );
}
