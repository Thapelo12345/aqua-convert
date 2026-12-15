"use client";
import { ErrorBoundary } from "react-error-boundary";
import ErrorDialog from "./components/errorHandlers/errorDialog";
import App from "./app";

export default function Home() {
  return (
    <ErrorBoundary 
    fallbackRender={({ error }) => (
        <ErrorDialog
          errorMessage={error instanceof Error ? error.message : String(error)}
        />
      )}
    >
      <App />
    </ErrorBoundary>
  );
}