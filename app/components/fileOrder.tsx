"use client";

import { ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/24/solid";
import { useEffect, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";

type PROPS = {
  files: File[];
  setMainList: Dispatch<SetStateAction<File[]>>;
};

const fileKeys = new WeakMap<File, string>();
let nextFileKey = 0;

function getFileKey(file: File) {
  let key = fileKeys.get(file);
  if (!key) {
    key = `file-${nextFileKey++}`;
    fileKeys.set(file, key);
  }
  return key;
}

export default function FileManager({ files, setMainList }: PROPS) {
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const pendingFocus = useRef<{
    fileKey: string;
    direction: "up" | "down";
  } | null>(null);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;

    const row = rowRefs.current.get(pending.fileKey);
    if (row) {
      const requestedButton = row.querySelector<HTMLButtonElement>(
        `[data-move="${pending.direction}"]`,
      );
      const fallbackButton = row.querySelector<HTMLButtonElement>("button");
      (requestedButton ?? fallbackButton)?.focus();
    }

    pendingFocus.current = null;
  }, [files]);

  function arrangeElements(move: "up" | "down", pos: number, fileKey: string) {
    const indexies: number[] = [];
    const newArr: File[] = [];
    for (let i = 0; i < files.length; i++) {
      if (move == "up") {
        if (i + 1 == pos) indexies.push(i + 1);
        else if (i == pos) indexies.push(i - 1);
        else indexies.push(i);
      } else {
        if (i - 1 == pos) indexies.push(i - 1);
        else if (i == pos) indexies.push(i + 1);
        else indexies.push(i);
      }
    } //end of 4 loop

    indexies.forEach((indexer) => newArr.push(files[indexer]));
    pendingFocus.current = { fileKey, direction: move };
    setMainList(newArr);
  } //end of arrange Elements

  return (
    <div className="scroll-track flex flex-col py-1 items-start w-70 max-h-full overflow-x-hidden overflow-y-auto">
      {files.map((file, index) => {
        const fileKey = getFileKey(file);
        return (
          <div
            key={fileKey}
            ref={(row) => {
              if (row) rowRefs.current.set(fileKey, row);
              else rowRefs.current.delete(fileKey);
            }}
            className="mx-4 m-2 p-1 flex flex-row items-start justify-between w-60"
          >
            <h6 className="text-start truncate w-50">{file.name}</h6>

            <div className="flex flex-col h-full  mt-0 text-xs">
              {index != 0 && (
                <button
                  type="button"
                  data-move="up"
                  aria-label={`Move ${file.name} up`}
                  className="cursor-pointer text-xs m-0.5 px-2"
                  onClick={() => arrangeElements("up", index, fileKey)}
                >
                  <ChevronUpIcon
                    className="font-extrabold w-3 h-3"
                    aria-hidden="true"
                  />
                </button>
              )}
              {index !== files.length - 1 && (
                <button
                  type="button"
                  data-move="down"
                  aria-label={`Move ${file.name} down`}
                  className="cursor-pointer text-xs m-0.5 px-2"
                  onClick={() => arrangeElements("down", index, fileKey)}
                >
                  <ChevronDownIcon
                    className="font-extrabold w-3 h-3"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
