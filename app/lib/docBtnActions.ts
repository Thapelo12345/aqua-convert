import { userStore } from "../stateManagement/userState";
import { mergePdf, DownloadPdf, convertImageToPdf } from "./pdfFunctions";
import { addNewHistoryItem } from "./addHistoryItems";
import JSZip from "jszip";

// this are the functions for the Pdf component
async function DocumentActions(
    btnAction:string, 
    files: File[], 
    openLoader: (value: boolean)=> void,
    loadAction: (value: string)=> void,
    clearFiles: (value: File[] | [])=> void,
    showLoadBar: (value: boolean)=> void,
    percentageLoad?: (value: number)=> void,
    validImages?: boolean,
){

if (btnAction === "merge" && files.length <= 1) {
    alert("You must have 2 or More PDF Files to be able To MERGE!.");
    return;
}

 if(btnAction === "convert" && (files.length === 0 || !validImages)) {
    alert("Image to Pdf requires selected JPG, JPEG, or PNG image files.");
    return;
}

    const appProcessing = userStore.getState().setAppProcessing

    const sourceFiles = files;
    appProcessing(true)
    openLoader(true)

    try{
    if(btnAction === "merge"){

    if(validImages) throw new Error("Invalid files, Cant Merge Images.")
    
    showLoadBar(false)
    loadAction("Merging PDF Files")
    const combine = await mergePdf(sourceFiles)
    if (!combine) throw new Error("Failed to combine the selected PDF Files.");

    const file = new File([combine], "converted.pdf", {
    type: "application/pdf",
    });
    DownloadPdf(file)
    }

    else if(btnAction === "convert"){

    showLoadBar(true)
    const zip = new JSZip();
    if(percentageLoad) percentageLoad(0)

    const documentFolder = zip.folder("New PDF Files!.");
    if (!documentFolder) throw new Error("Unable to create the ZIP folder.");

    for (const [index, image] of sourceFiles.entries()) {
        const pdfBlob = await convertImageToPdf(image);
    
        if (!pdfBlob) throw new Error(`Failed to convert ${image.name} to PDF.`);
    
         const baseName = image.name.replace(/\.[^.]+$/, "");
        documentFolder.file(`image-${index + 1}__${baseName}.pdf`, pdfBlob);
        if(percentageLoad) percentageLoad(Math.round(((index + 1) / (sourceFiles.length + 1)) * 100));
    }// end of 4 loop

    loadAction("Creating ZIP archive...");
    const content = await zip.generateAsync({ type: "blob" }, ({ percent }) => {
    if(percentageLoad) percentageLoad(Math.round(((sourceFiles.length + percent / 100) /(sourceFiles.length + 1)) * 100));
    });

    //Setting up download
    const link = document.createElement("a");
    link.href = URL.createObjectURL(content);
    link.download = "all_my_files.zip";

    loadAction("Downloading Folder");

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

    }//end of else if

    await addNewHistoryItem(files)
    clearFiles([])

    }
    catch(err: unknown){
    const errMessage = err instanceof Error ? err.message : "Failed To Process File!."
    alert(errMessage)
    }
    finally{
    showLoadBar(false)
    appProcessing(false)
    openLoader(false)  
    }

}//end of document function

export { DocumentActions }