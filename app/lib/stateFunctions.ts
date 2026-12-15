import { userStore } from "../stateManagement/userState";

function getFileType(currentFile: File) {
  if (currentFile.type.startsWith("video/")) return "video";
  else if (currentFile.type.startsWith("image/")) return "image";
  else if (currentFile.type.startsWith("application/")) return "docs";

  return "";
} //end of get File Type function

function creatingHistoryItem(historyFile: File) {
  
  const currentDate = new Date();
  const dateAndTime = currentDate.toISOString().split("T");

  const historyName = historyFile.name;
  const historyType = getFileType(historyFile);
  const historyDate = dateAndTime[0];

  const [hour, minute] = [
    dateAndTime[1].split(":")[0],
    dateAndTime[1].split(":")[1],
  ];
  let correntHour: string;
  let historyDayPeriod: string;

  switch (hour) {
    case "13":
      correntHour = "01";
      historyDayPeriod = "pm";
      break;

    case "14":
      correntHour = "02";
      historyDayPeriod = "pm";
      break;

    case "15":
      correntHour = "03";
      historyDayPeriod = "pm";
      break;

    case "16":
      correntHour = "04";
      historyDayPeriod = "pm";
      break;

    case "17":
      correntHour = "05";
      historyDayPeriod = "pm";
      break;

    case "18":
      correntHour = "06";
      historyDayPeriod = "pm";
      break;

    case "19":
      correntHour = "07";
      historyDayPeriod = "pm";
      break;

    case "20":
      correntHour = "08";
      historyDayPeriod = "pm";
      break;

    case "21":
      correntHour = "09";
      historyDayPeriod = "pm";
      break;

    case "22":
      correntHour = "10";
      historyDayPeriod = "pm";
      break;

    case "23":
      correntHour = "11";
      historyDayPeriod = "pm";
      break;

    case "12":
      correntHour = "12";
      historyDayPeriod = "pm";
      break;

    case "00":
      correntHour = "12";
      historyDayPeriod = "am";
      break;

    default:
      correntHour = hour;
      historyDayPeriod = "am";
      break;
  }

  const historyTime = `${correntHour}:${minute}`;
  return {
    historyName,
    historyType,
    historyDate,
    historyTime,
    historyDayPeriod,
  };
} //end creating History Item function

async function getCloudData(
  load: (value: boolean)=> void,
  signal?: AbortSignal
) {

  const setAppProcess = userStore.getState().setAppProcessing
  try {
    load(true)
    setAppProcess(true)
    const connectToCloud = await fetch("/api/get-user-data", { method: "GET", signal });

    if (!connectToCloud.ok) throw new Error("Failed to connect to server!.");
    const cloudData = await connectToCloud.json();

    if (
      cloudData.message !== "Use data was Successfully FOUND!." &&
      cloudData.message !== "user Data updated successfully!."
    )
      throw new Error("This initialize Error: " + cloudData.message);
    
    if (signal?.aborted) return;
    const userDetails = cloudData.data;
    if (
      userStore.getState().userId !== userDetails.userId ||
      signal?.aborted
    ) {
      return;
    }

    const { setName, setEmail, setAvatar, setItemsHistory } =
      userStore.getState();
    setName(userDetails.name);
    setEmail(userDetails.email);
    setAvatar(userDetails.image);
    setItemsHistory(userDetails.historyItems);

    if (userStore.getState().usersComments.length === 0) {
      const cloudServer = await fetch("/api/get-comments", { method: "GET", signal });

      if (!cloudServer.ok)
        throw new Error("Failed to connect to Comment Server!.");

      const cloudComments = await cloudServer.json();

      if (cloudComments.message !== "Recived all Comments Successfully")
        throw new Error(cloudComments.message);

      const allComments = cloudComments.data;

      if (
        signal?.aborted ||
        userStore.getState().userId !== userDetails.userId
      ) {
        return;
      }

      for (const comment of allComments) {
        userStore.getState().addComment({
          commentId: comment._id,
          ownerAvatar: comment.ownerAvatar,
          ownerName: comment.ownerName,
          ownerId: comment.ownerId,
          createdDate: comment.createdDate,
          commentMessage: comment.commentMessage,
        });
      } //end 4 loop
    } // end of if

  
  } catch (err: unknown) {
    if (signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) return;
    alert(err instanceof Error ? err.message : "unknown cloud error!.");
  }
  finally{
    if (!signal?.aborted) load(false);
    setAppProcess(false)
  }
} //end of connect to cloud function

export { getFileType, creatingHistoryItem, getCloudData };
