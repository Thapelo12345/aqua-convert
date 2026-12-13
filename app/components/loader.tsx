"use client";
type PROPS = {
  percentage: number;
};

export default function Loader({ percentage }: PROPS) {
  return (
    <div className=" p-2 w-full flex flex-col items-center m-2">
      <div
        className="w-full h-2 rounded-lg overflow-hidden m-2"
        role="progressbar"
        aria-label="Conversion progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        style={{
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          className="bg-[cyan] h-full"
          style={{
            boxShadow: "1px 0 10px black",
            width: `${percentage}%`,
          }}
        ></div>
      </div>

      <span>{percentage}%</span>
    </div>
  );
}
