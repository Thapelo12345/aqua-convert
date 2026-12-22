"use client"
import { useState, useEffect, useRef } from "react";
import FileManager from "../fileOrder";
import {
  VideoCameraIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/solid";
import { useDropzone } from "react-dropzone";
import ImageDisplay from "../imageDisplay";
import Image from "next/image";
import { captureVideoFrame } from "@/app/lib/inputComponent";
import { userStore } from "@/app/stateManagement/userState";

type PROP = {
  inputType: string;
  videoImageUrl?: string;
  docClear?: boolean;
  pdfName?:string | null;
  setPdfName?: (value: string | null)=> void;
  imageName?: string | null;
  setImageName?: (value: string | null)=> void;
  mediaClear?: boolean;
  setClear?: (value: boolean) => void;
  setVideoImageUrl?: (value: string) => void;
  selectedFiles?: File[];
  selectedVideo?: File | null;
  setImageValidation?: (value: boolean) => void;
  setFilesInput?: (value: File[] | ((currentList: File[]) => File[])) => void;
  setFileInput?: (value: File) => void;
};

const imageFormats = ["jpg", "jpeg", "png"];

function revokeVideoFrame(frame: { blob: Blob; url: string } | null) {
  if (frame) URL.revokeObjectURL(frame.url);
}

export default function InputComponent({
  inputType,
  videoImageUrl,
  docClear = false,
  pdfName,
  setPdfName,
  imageName,
  setImageName,
  mediaClear = false,
  setClear,
  setVideoImageUrl,
  setImageValidation,
  selectedFiles = [],
  selectedVideo = null,
  setFilesInput,
  setFileInput,
}: PROP) {

  const userIsLoggedIn = userStore((state)=> state.userLoggedIn)
  const appProcessRuning = userStore((state)=> state.appIsProcessing)

  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isCapturingFrame, setIsCapturingFrame] = useState(false);

  const frameRef = useRef<{ blob: Blob; url: string } | null>(null);
  const captureIdRef = useRef(0);
  const captureControllerRef = useRef<AbortController | null>(null);
  const activeVideoRef = useRef<File | null>(selectedVideo);


  useEffect(() => {
    if(inputType !== "media") return

    if (selectedVideo !== activeVideoRef.current) {
      activeVideoRef.current = selectedVideo;
      captureIdRef.current += 1;
      captureControllerRef.current?.abort();
      captureControllerRef.current = null;
      setIsCapturingFrame(false);
    }
  }, [inputType, selectedVideo]);

  useEffect(() => {
    if (!mediaClear) return;

    captureIdRef.current += 1;
    captureControllerRef.current?.abort();
    captureControllerRef.current = null;
    revokeVideoFrame(frameRef.current);
    frameRef.current = null;
    setVideoImageUrl?.("");
    setClear?.(false);
  }, [mediaClear, setClear, setVideoImageUrl]);

  useEffect(() => {
    if (!docClear) return;

    setImageUrls([]);
    setClear?.(false);
    // setFilesInput?.([])
  }, [docClear, setClear]);

  const { getRootProps, getInputProps } = useDropzone({
    disabled: appProcessRuning,
    maxFiles: inputType === "media" ? 1 : 10,
    accept:
      inputType === "media"
        ? { "video/*": [] }
        : { "application/pdf": [], "image/*": [] },

    onDrop: async (acceptedFiles, fileRejections) => {
      if (fileRejections.length > 0) {
        const rejectedFiles = fileRejections

          .map(({ file, errors }) => {
            const reasons = errors.map((error) => error.message).join(", ");
            return `${file.name}${reasons ? `: ${reasons}` : ""}`;
          })
          .join("\n");
        alert(`These files were omitted:\n${rejectedFiles}`);
      }

      if (acceptedFiles.length === 0 || appProcessRuning) return;

      if(!userIsLoggedIn){
        alert("Please log in to your account before uploading files.")
        return
      }

      if (inputType === "media") {

        if(acceptedFiles.length > 1){
          alert("Cant Select Multiple video File!...\n You need to Select One!.")
          return
        }
        const videoFile = acceptedFiles[0];

        if (!videoFile) return;

        const captureId = ++captureIdRef.current;
        captureControllerRef.current?.abort();

        const captureController = new AbortController();
        captureControllerRef.current = captureController;
        activeVideoRef.current = videoFile;
        revokeVideoFrame(frameRef.current);
        frameRef.current = null;
        setVideoImageUrl?.("");
        setIsCapturingFrame(true);
        setFileInput?.(acceptedFiles[0]);
        try {
          const frame = await captureVideoFrame(videoFile, captureController.signal);
          // const frame = await captureVideoFrame(videoFile, 2)
          if (captureId !== captureIdRef.current) {
            if (frame) URL.revokeObjectURL(frame.url);
            return;
          }
          revokeVideoFrame(frameRef.current);
          frameRef.current = frame;
          if (frame) setVideoImageUrl?.(frame.url);

        } catch (error) {
          if (captureId === captureIdRef.current) 
            alert( error instanceof Error ? error.message : "Unable to capture a frame from the selected video.");
          
        } finally {
          if (captureId === captureIdRef.current) {
            captureControllerRef.current = null;
            setIsCapturingFrame(false);
          }
        }
      } //end of outer if

      else {
        
        // checking if all input files are images
        const validImages = acceptedFiles
          .map((file) => file.name)
          .every((name) =>
            imageFormats.some((ext) => name.toLowerCase().endsWith(`.${ext}`)),
          );

        //check is all inputed files are pdf's
        const validPdf = acceptedFiles
          .map((file) => file.name)
          .every((name) => name.toLowerCase().endsWith(".pdf"));
          
          setImageValidation?.(validImages);

        if (acceptedFiles.length > 1) {
          if (validImages)
            setImageUrls([
              ...acceptedFiles.map((file) => URL.createObjectURL(file)),
            ]);
          else setImageUrls([]);

          // i am making sure that all my files are from the same type of files
          // If images then the should not be any pdf or txt files
          if (validImages || validPdf) setFilesInput?.([...acceptedFiles]);
          else alert("File formats dont match!.");
        } //end of inner if

        else {
          setImageUrls([]);
          if (validPdf || validImages) {
            setFilesInput?.([...acceptedFiles]);
            if (validPdf) setPdfName?.(acceptedFiles[0].name);
            else setImageName?.(acceptedFiles[0].name);
          } else alert("File formats dont match!.");
        } //end of inner if
      } //end of outer else
    },
  });

  useEffect(() => {
    return () => {
      imageUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imageUrls]);

  useEffect(() => {
    return () => {
      captureIdRef.current += 1;
      captureControllerRef.current?.abort();
      captureControllerRef.current = null;
      revokeVideoFrame(frameRef.current);
      frameRef.current = null;
    };
  }, []);

  return (
    <div
      className="input-tags cursor-pointer"
      style={{ boxShadow: "0 0.8px 0.8px rgb(0,0,0,)" }}
    >

      {selectedFiles.length > 1 &&
        setFilesInput &&
        (imageUrls.length !== 0 ? (
          <ImageDisplay imageUrls={imageUrls} />
        ) : (
          <FileManager
            files={selectedFiles}
            setMainList={(value) =>
              setFilesInput(
                typeof value === "function" ? value(selectedFiles) : value,
              )
            }
          />
        ))}

      {(imageName || pdfName) && (
        <div className="flex flex-col items-center justify-center gap-5 w-full h-full overflow-hidden">
          <Image
            src={!imageName ? "/icons/pdf.png" : "/icons/3d-photo.png"}
            alt="Image preview"
            width={50}
            height={50}
            unoptimized
          />

          <p className="w-full min-w-0 truncate px-2 text-start"><small>{!imageName ? pdfName : imageName}</small></p>
        </div>
      )}

      {selectedFiles.length === 0 &&
        !videoImageUrl &&
        !imageName &&
        !pdfName &&
        (!selectedVideo || isCapturingFrame) && (
          <div {...getRootProps({ className: "flex flex-col items-center dropzone" })}>

        {inputType === "media"
        ? !videoImageUrl && (
            <VideoCameraIcon className="w-10 h-10 m-2 text-[cyan]" />
          )
        : !imageName &&
          !pdfName && (
            <ClipboardDocumentIcon
              className={`${selectedFiles.length === 0 ? "block" : "hidden"} w-10 h-10 m-2 text-[cyan]`}
            />
          )}

            <input {...getInputProps()} />
            <p>
              <small>
                {isCapturingFrame ? (
                  "Preparing video preview..."
                ) : (
                  <>
                    Drag and drop some files here,
                    <br /> or click to select files
                  </>
                )}
              </small>
            </p>
          </div>
        )}

      {inputType === "media" &&
        selectedVideo &&
        !videoImageUrl &&
        !isCapturingFrame && (
          <div className="flex flex-col items-center justify-center gap-2 w-full h-full overflow-hidden">
            <VideoCameraIcon className="w-10 h-10 m-2 text-[cyan]" />
            <p className="w-full min-w-0 truncate px-2 text-center">
              <small>{selectedVideo.name}</small>
            </p>
          </div>
        )}

      {inputType === "media" && videoImageUrl && (
        <Image
          className="w-full h-full rounded-lg"
          style={{ opacity: 0.6 }}
          src={videoImageUrl}
          alt="Video preview"
          width={440}
          height={160}
          unoptimized
        />
      )}
    </div>
  );
}