"use client";
import HistoryItem from "./ui/historyItem";
import { userStore } from "../stateManagement/userState";

export default function HistoryList() {
  const historyItems = userStore((state) => state.historyItems);
  const clearHistory = userStore((state) => state.clearHistory);

  return (
    <section className="flex max-h-90 flex-col overflow-hidden p-2">
      <button
        className="mx-auto cursor-pointer"
        onClick={async () => {
          try {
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
        }}
      >
        Clear History
      </button>

      <div className="scroll-track min-h-0 flex-1 overflow-y-auto">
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
        </ul>
      </div>
    </section>
  );
}
