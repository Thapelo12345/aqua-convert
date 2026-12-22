"use client";
import { Atom } from "react-loading-indicators";

type PROPS = {
loaderAction: string;
loaderSize: "small" | "medium";
}
export default function SphereLoader({ loaderAction, loaderSize }:PROPS) {
  return (
    <div className="flex flex-col items-center justify-center w-full max-w-60 p-2">
      <Atom
        color={[
          "#E4F5F6",
          "#baf057",
          "#6dff00",
          "#3437e6",
          "#9200ff",
          "#00ecff",
        ]}
        size={loaderSize}
        textColor="White"
      />
      <h6 className="text-xs lg:text-sm text-white text-center whitespace-normal wrap-break-word">{loaderAction}</h6>
    </div>
  );
}
