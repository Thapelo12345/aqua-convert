import { create } from 'zustand'

export type HISTORY = {
historyName: string;
historyType: string | null;
historyDate: string,
historyTime: string,
historyDayPeriod: string
}

type COMMENT = {
commentId: string;
ownerAvatar: string;
ownerName: string;
ownerId: string;
createdDate: string;
expireDate: string;
commentMessage: string;
}

type USER = {
  userId: string;
  userLoggedIn: boolean;
  appIsProcessing: boolean;
  userAvatarUrl: string;
  name: string;
  email: string;
  usersComments: COMMENT[];
  historyItems: HISTORY[];

  setUserId: (value: string)=> void;
  setLoggedIn: (value: boolean)=> void;
  setAppProcessing: (value: boolean)=> void;
  setAvatar: (value: string) => void;
  setName: (value: string) => void;
  setEmail: (value: string) => void;
  setComments: (value: COMMENT[]) => void;
  addComment: (value: COMMENT)=>void;
  removeComment: (commentId: string)=>void;
  updateComment: (value1: string, value2: string)=> void;
  setItemsHistory: (value: HISTORY[]) => void;
  clearHistory: ()=>void;
  addHistoryItems: (value: HISTORY)=> void;
  resetState: () => void;
};

const userStore = create<USER>()((set) => ({
  userId: "",
  userLoggedIn: false,
  appIsProcessing: false,
  userAvatarUrl: "",
  name: "",
  email: "",
  usersComments: [],
  historyItems: [],

  setUserId: (newId: string)=> set({userId: newId}),
  setLoggedIn: (loggedIn: boolean)=> set({userLoggedIn: loggedIn}),
  setAppProcessing: (proocessing: boolean)=> set({appIsProcessing: proocessing}),
  setAvatar: (userAvatarUrl) => set({ userAvatarUrl }),
  setName: (name) => set({ name }),
  setEmail: (email) => set({ email }),
  setComments: (usersComments) => set({ usersComments }),
  addComment: (newComment: COMMENT) => set((state) => ({ usersComments: [...state.usersComments, newComment] })),
  removeComment: (commentId) => set((state) => ({ usersComments: state.usersComments.filter(comment => comment.commentId !== commentId) })),
  updateComment: (newComment: string, commentId: string)=> set((state)=>({
    usersComments: state.usersComments.map((comment)=> comment.commentId === commentId ? {...comment, commentMessage: newComment} : comment)
  })),
  setItemsHistory: (historyItems) => set({ historyItems }),
  clearHistory: ()=> set({historyItems: []}),
  addHistoryItems: (newHistoryItem: HISTORY)=> set((state)=>({
  historyItems: [...state.historyItems, newHistoryItem] 
  })),
  resetState: () => set({
    userId: "",
    userLoggedIn: false,
    userAvatarUrl: "",
    name: "",
    email: "",
    usersComments: [],
    historyItems: [],
  }),
}));

export { userStore }