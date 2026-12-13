"use client";
import { useState, useRef } from "react";
import InputComponent from "../ui/inputComponent";
import { Atom } from "react-loading-indicators";
import Loader from "../loader";
import Button from "../ui/button";
import { compressPdf } from "../../lib/pdfFunctions";
import { userStore } from "@/app/stateManagement/userState";
import { DocumentActions } from "@/app/lib/docBtnActions";
import { addNewHistoryItem } from "@/app/lib/addHistoryItems";

type CompressionLevel = "lossless" | "balanced" | "max";

export default function PdfComponent() {

  const setStoreProcessing = userStore((state) => state.setAppProcessing);
  const processing = userStore((state) => state.appIsProcessing);

  const [docFiles, setDocFile] = useState<File[]>([]);
  const docFileRef = useRef(docFiles);

  const selectionVersionRef = useRef(0);
  const [loadBar, setLoadBar] = useState(false);

  const newPdfSelectionVersionRef = useRef<number | null>(null);
  const [compressionLevel, setCompressionLevel] = useState<
    CompressionLevel | ""
  >("");

  const [pdfName, setPdfName] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);

  const [load, setLoad] = useState(false);
  const [loadAction, setLoadAction] = useState("");

  const [percentage, setPercentage] = useState(0);
  const [clearDoc, setClearDoc] = useState(false);

  const validImagesRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const compressButtonRef = useRef<HTMLButtonElement>(null);

  const checkImageValidation = (value: boolean) => {
    validImagesRef.current = value;
  };

  const updateDocFile = (
    nextFiles: File[] | ((currentFiles: File[]) => File[]),
  ) => {
    const updatedFiles =
      typeof nextFiles === "function"
        ? nextFiles(docFileRef.current)
        : nextFiles;
    docFileRef.current = updatedFiles;
    setDocFile(updatedFiles);
  };

  const updateSelection = (
    nextFiles: File[] | ((currentFiles: File[]) => File[]),
  ) => {
    selectionVersionRef.current += 1;
    newPdfSelectionVersionRef.current = null;
    updateDocFile(nextFiles);
  };

  return (
    <div className="flex flex-col ">
      <div className="flex flex-col md:flex-row">
        <InputComponent
          inputType="documents"
          docClear={clearDoc}
          pdfName={pdfName}
          setPdfName={setPdfName}
          imageName={imageName}
          setImageName={setImageName}
          setClear={setClearDoc}
          setImageValidation={checkImageValidation}
          selectedFiles={docFiles}
          setFilesInput={updateSelection}
        />

        <div className="grid grid-cols-2 md:flex md:flex-col md:items-start gap-0">
          {/* Merge PDF Btn */}
          <Button
            buttonText="Merge Pdf"
            buttonAction={async () =>
              await DocumentActions(
                "merge",
                docFiles,
                setLoad,
                setLoadAction,
                setDocFile,
                setLoadBar,
                undefined,
                validImagesRef.current,
              )
            }
          />

          {/* Convert Image to PDf Btn */}
          <Button
            buttonText="Image To Pdf"
            buttonAction={async () => {
              await DocumentActions(
                "convert",
                docFiles,
                setLoad,
                setLoadAction,
                setDocFile,
                setLoadBar,
                setPercentage,
                validImagesRef.current,
              );
            }}
          />

          <div className="relative inline-block">
            {/* Compress Btn */}
            <Button
              buttonRef={compressButtonRef}
              buttonText="Compress"
              buttonAction={() => {
                if (validImagesRef.current) {
                  alert("Cant Compress an IMAGE file!.");
                  return;
                }

                const button = compressButtonRef.current;
                const dialog = dialogRef.current;

                if (
                  !button ||
                  !dialog ||
                  dialog.open ||
                  processing ||
                  docFiles.length === 0
                )
                  return;

                if (docFiles.length > 1) {
                  alert("You can only Compress a single FILE!..");
                  return;
                } //end of if

                const buttonBounds = button.getBoundingClientRect();
                dialog.style.top = "0px";
                dialog.style.left = "0px";
                dialog.showModal();

                const dialogBounds = dialog.getBoundingClientRect();
                const viewportMargin = 8;
                let top = buttonBounds.bottom + 10;
                if (
                  top + dialogBounds.height >
                  window.innerHeight - viewportMargin
                ) {
                  top = buttonBounds.top - dialogBounds.height - 10;
                }

                const maxTop = Math.max(
                  viewportMargin,
                  window.innerHeight - dialogBounds.height - viewportMargin,
                );

                const maxLeft = Math.max(
                  viewportMargin,
                  window.innerWidth - dialogBounds.width - viewportMargin,
                );
                dialog.style.top = `${Math.max(viewportMargin, Math.min(top, maxTop))}px`;
                dialog.style.left = `${Math.max(
                  viewportMargin,
                  Math.min(buttonBounds.left + 60, maxLeft),
                )}px`;
              }}
            />

            <dialog
              ref={dialogRef}
              aria-label="PDF compression"
              className="bg-black/50 md:bg-black/0 rounded-lg p-2"
              style={{ position: "fixed", margin: 0, inset: "auto" }}
            >
              <div className="flex flex-col items-center justify-center">
                <label
                  className="text-white text-sm"
                  style={{ textShadow: "0 0 2px black" }}
                  htmlFor="compress-level"
                >
                  Compress Level
                </label>

                <select
                  id="compress-level"
                  aria-label="Compression level"
                  style={{ textShadow: "0 0 3px black" }}
                  value={compressionLevel}
                  disabled={processing}
                  onChange={async (e) => {
                    const selectedLevel = e.currentTarget.value;
                    if (
                      (selectedLevel !== "lossless" &&
                        selectedLevel !== "balanced" &&
                        selectedLevel !== "max") ||
                      processing ||
                      !docFiles[0]
                    ) {
                      return;
                    }
                    setLoadBar(true)
                    setStoreProcessing(true);

                    setLoad(true);
                    setLoadAction("Compressing file");
                    setPercentage(0);
                    setCompressionLevel(selectedLevel);
                    dialogRef.current?.close();

                    const selectionVersion = selectionVersionRef.current;
                    try {
                      const compressedFile = await compressPdf(
                        docFiles[0],
                        selectedLevel,
                        setPercentage,
                      );

                      if (!compressedFile)
                        throw new Error("PDF compression returned no file.");

                      if (
                        docFileRef.current !== docFiles ||
                        selectionVersionRef.current !== selectionVersion
                      )
                        throw new Error("Convertion Fail!.");

                      const file = new File(
                        [compressedFile],
                        "compressedPdf.pdf",
                        { type: "application/pdf" },
                      );

                      // 1. Create a temporary URL pointing to the file in memory
                      const url = URL.createObjectURL(file);

                      // 2. Create a hidden link element and trigger the download
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = file.name; // Uses "compressedPdf.pdf"
                      document.body.appendChild(link);
                      link.click();

                      // 3. Clean up the DOM and free up memory
                      document.body.removeChild(link);
                      URL.revokeObjectURL(url);

                      await addNewHistoryItem(docFiles)
                    
                      updateDocFile([]);
                      setClearDoc(true);
                      setPdfName(null);
                      setImageName(null);
                      setLoad(false);
                      setCompressionLevel("");

                      newPdfSelectionVersionRef.current = selectionVersion;
                    } catch (err: unknown) {
                      alert(
                        err instanceof Error
                          ? err.message
                          : "PDF compression failed.",
                      );
                    } finally {
                      setCompressionLevel("");
                      setStoreProcessing(false);
                      setLoadBar(false)
                      setLoad(false);
                    }
                  }}
                >
                  <option value="" disabled>
                    Select compression level
                  </option>
                  <option value="lossless">LOW</option>
                  <option value="balanced">MEDIUM</option>
                  <option value="max">HIGH</option>
                </select>

                <button
                  className="border border-red-300 my-2 p-2 px-4 text-white text-xs rounded-lg cursor-pointer"
                  style={{
                    boxShadow: "1px 1px 10px black",
                    backdropFilter: "blur(10px)",
                  }}
                  onClick={()=>{
                    setDocFile([])
                    updateDocFile([]);
                    setClearDoc(true);
                    setPdfName(null);
                    setImageName(null);
                    setLoad(false);
                    setCompressionLevel("");
                    const dialog = dialogRef.current;
                    dialog?.close()
                  }}
                >
                  Cancel Compression
                </button>
              </div>
            </dialog>
          </div>

          {/* Clear Btn */}
          {docFiles.length > 0 && (
            <Button
              buttonText="Clear"
              buttonAction={() => {
                if (processing) return;

                updateSelection([]);
                setClearDoc(true);
                if (pdfName) setPdfName(null);
                if (imageName) setImageName(null);
                setDocFile([]);
              }}
            />
          )}
        </div>

        {/* load section */}
      </div>

      {load && (
        <div className="load-section">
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
          {loadBar && <Loader percentage={percentage} />}
        </div>
      )}
    </div>
  );
}
