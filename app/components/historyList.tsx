"use client";
import { useState } from "react"
import HistoryItem from "./ui/historyItem";
import { userStore } from "../stateManagement/userState";
import SmallerLoader from "./smallerLoader";

export default function HistoryList() {
  const historyItems = userStore((state) => state.historyItems);
  const clearHistory = userStore((state) => state.clearHistory);
  const [load, setLoad] = useState(false)

  return (
    <section className="flex max-h-90 flex-col overflow-hidden p-2">
      <button
        className="mx-auto cursor-pointer"
        onClick={async () => {
          if(load) return

          try {
            setLoad(true)
            const response = await fetch("/api/clear-history", { method: "DELETE"});

            if (!response.ok)
              throw new Error("Failed to clear history on server.");

            const data = await response.json();
            if (data.message !== "History cleared successfully.") {
              throw new Error(data.message ?? "Failed to clear history.");
            }

            clearHistory();

          } catch (err: unknown) {
            console.log(err instanceof Error ? err.message : "Unknown error");
          }
          finally{setTimeout(()=> setLoad(false), 1000)}
        }}
      >
        Clear History
      </button>

      <div className="scroll-track min-h-0 flex-1 overflow-y-auto">
        {(!load && historyItems.length !== 0) && (
          <ul>
          {historyItems.map((item, index) => (
            <li key={index}>
              <HistoryItem
                fileName={item.historyName}
                iconType={item.historyType}
                date={item.historyDate}
                time={item.historyTime}
                dayPeriod={item.historyDayPeriod}
              />
            </li>
          ))}
        </ul>)}
        {(!load && historyItems.length === 0) && (
          <h6 className="text-center p-2 m-2 text-xs text-white">No History Items...</h6>
        )}

        {load && (<SmallerLoader />)}
      </div>
    </section>
  );
}
