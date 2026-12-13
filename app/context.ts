import { createContext } from "react"

type PROCESS = {
    processing: boolean;
    setProcessing: (value: boolean)=> void;
}

export const convertProcess = createContext<PROCESS>({
    processing: false,
    setProcessing: () => {},
})