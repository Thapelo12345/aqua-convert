import { Lobster } from "next/font/google";
import { FilmIcon, DocumentDuplicateIcon, DocumentArrowDownIcon } from "@heroicons/react/24/outline";

const lobster = Lobster({
  weight: "400",
  subsets: ["latin"],
});

export default function Footer() {
  return (
    <footer className="relative z-10 w-full p-2 pb-5">
      <div className="flex flex-col md:flex-row items-start justify-between w-full">
        <div className="m-2">
          <h4 className={`${lobster.className} text-lg md:text-md underline`}>
            <span
              className="text-black"
              style={{ textShadow: "0 0 3px white" }}
            >
              {" "}
              Aqua
            </span>
            <span className="text-[cyan]">Convertor</span>
          </h4>

          <p className="text-white">
            <small>Convert video files, compress PDFs and merge</small>
          </p>
          <p className="text-white">
            <small>documents — all in one calm little app.</small>
          </p>
        </div>

        <div>
          <h6 className="text-md ml-4">Tools</h6>
          <ul className="grid grid-cols-2 md:grid-cols-1">
            <li>
            <FilmIcon className="w-4 h-4 mx-2" />
            Video Converter</li>
            <li>
            <DocumentArrowDownIcon className="w-4 h-4 mx-2"/>    
            Compress PDF</li>
            <li>
            <DocumentDuplicateIcon className="w-4 h-4 mx-2"/>    
            Merge PDF</li>
          </ul>
        </div>
        
      </div>
      <hr />

      <div className="flex flex-col lg:flex-row items-start justify-between w-full p-2">
        <p className="text-white">
          <small>© 2026 Aqua-Convertor. All rights reserved.</small>
        </p>

        <p className="text-xs lg:text-center w-full p-2 my-2 lg:my-0 mx-0 lg:w-[50%] whitespace-normal wrap-break-word"
        style={{textShadow: "0 0 3px black"}}
        >
          <small>
            Aqua-Convert is an all-in-one file conversion app designed to make everyday document and media tasks quick and effortless. It lets you convert images to PDF, combine multiple PDFs into a single document, compress PDF files to save space, and convert videos between different formats—all in one place. The app was created by Thapelo, who built it from the ground up starting today.
          </small>
        </p>
        <p className="text-white">
          <small>Made for fast, simple file conversions.</small>
        </p>
      </div>
    </footer>
  );
}
