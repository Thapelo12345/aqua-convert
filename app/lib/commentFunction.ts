import { userStore } from "../stateManagement/userState";

type CLOUDCOMMENT = {
  _id: string;
  ownerAvatar: string;
  ownerId: string;
  ownerName: string;
  createdDate: string;
  expireDate: string;
  commentMessage: string;
}

// This function lets me store array indexes that need to be display instead of searching the array
function getPageIndexes(arrayLength: number, pageNumber: number): number[] {
  const commentsPerPage = 4;

  const startIndex = (pageNumber - 1) * commentsPerPage;
  const endIndex = Math.min(startIndex + commentsPerPage, arrayLength);

  return Array.from(
    { length: Math.max(0, endIndex - startIndex) },
    (_, index) => startIndex + index
  );
}// end h=getPageIndexs function


function getExpireDate(dateString: string): Date {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date string: "${dateString}"`);
  }

  date.setUTCDate(date.getUTCDate() + 30);

  return date;
}

function getMonthName(month: number){

  switch(month){
    case 0:
      return "January"

    case 1:
      return "February"

    case 2:
      return "March"

    case 3:
      return "April"

    case 4: 
      return "May"

    case 5:
      return "June"

    case 6:
      return "July"

    case 7:
      return "August"

    case 8:
      return "September"

    case 9:
      return "October"

    case 10:
      return "Novermber"

    case 11:
      return "December"

    default:
      return "No month Found!."
  }
}//end of get month

async function loadComments(
  startLoading: (value: boolean)=> void, 
  setTotalPages: (value: number)=> void, 
  currentPageNumber: number,
  setIndexes: (value: number[])=> void,
  replaceExisting = false,
): Promise<boolean> {

  const allComment = userStore.getState().usersComments
  
   try{
      startLoading(true)
      const getCloudComment = await fetch(`/api/get-comments?page=${currentPageNumber}`, {method: "GET"})
  
      if(!getCloudComment.ok) throw new Error("Failed to connect with Server!.")
  
      const commentData = await getCloudComment.json()

      if(commentData.message === "No cloud Comments!.") {
        if (replaceExisting) {
          setIndexes([]);
          userStore.getState().setComments([]);
          userStore.getState().setTotalComments(0);
          setTotalPages(0);
        }
        return true;
      }
      const cloudComments = commentData.comments
  
      // This is the array copires the store comments array 
      // So instead of refreshing each time a new comment is added to the store i can just add one new array
      const tempArray = replaceExisting ? [] : [...allComment]
      
      if(cloudComments.length > 0)

      cloudComments.forEach((comment: CLOUDCOMMENT)=> tempArray.push({
        commentId: comment._id,
        ownerAvatar: comment.ownerAvatar,
        ownerName: comment.ownerName,
        ownerId: comment.ownerId,
        createdDate: comment.createdDate,
        commentMessage: comment.commentMessage,
      }))

       
      setIndexes(getPageIndexes(tempArray.length, currentPageNumber))
      
      userStore.getState().setComments(tempArray)
      userStore.getState().setTotalComments(commentData.totalComments)
      setTotalPages(Math.ceil(commentData.totalComments / 4))
      return true;
    }
    catch(err: unknown){
      const errMessage = err instanceof Error ? err.message : "Internal server Error"
      alert(errMessage)
      return false;
    }
    finally{startLoading(false)}

}//end of loading comment function

export { getExpireDate, getMonthName, loadComments, getPageIndexes}