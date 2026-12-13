import { userStore } from "../stateManagement/userState"
import { creatingHistoryItem } from "@/app/lib/stateFunctions";

export async function addNewHistoryItem(files: File[]){
const storeHistory = userStore.getState().historyItems 
const saveHistory = userStore.getState().addHistoryItems

const newHistoryItems = files.filter((item)=> !storeHistory.some((history)=> history.historyName === item.name))

const saveToCloud = await fetch("/api/add-DocHistory", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newHistoryItems: newHistoryItems.map((item) => creatingHistoryItem(item)) }),
})

if(!saveToCloud.ok) throw new Error("Failed to save History to cloud!.")

 newHistoryItems.map((item)=> saveHistory(creatingHistoryItem(item)))

}//end of add history document
