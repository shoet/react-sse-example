import clsx from "clsx";
import type { Route } from "./+types/home";
import { useState } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export function clientLoader(props: Route.ClientLoaderArgs) {
  return {};
}

async function* getStreamResponse() {
  const res = await fetch(import.meta.env.VITE_PUBLIC_API_URL + "/stream", {
    method: "GET",
    keepalive: true,
  });
  if (!res.ok) {
    throw new Error(`failed: status=${res.status}
  statusText=${res.statusText}`);
  }
  if (!res.body) throw new Error("no body");

  const decoder = new TextDecoder();
  let buffer = "";

  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buffer += decoder.decode(chunk, { stream: true });

    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const event = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);

      for (const line of event.split("\n")) {
        if (line.startsWith(":")) {
          console.debug("comment:", line.slice(1).trim());
          continue;
        }
        if (line.startsWith("data: ")) {
          console.debug("data:", line.slice(6).trim());
          yield line.slice(6);
        }
      }
    }
  }
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [text, setText] = useState<string>("");
  const onClick = async () => {
    try {
      setIsLoading(true);
      setText("");
      for await (const t of getStreamResponse()) {
        setText((prev) => prev + t);
      }
    } catch (e) {
      throw new Error("failed to ", { cause: e });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div>
      <div
        className={clsx(
          "w-[800px] min-h-[600px]",
          "rounded-lg p-4",
          "bg-white shadow-md",
        )}
      >
        <div>
          <textarea
            className={clsx(
              "w-full h-full resize-none",
              "border border-gray-300 rounded-lg p-2",
              "text-black",
              "field-sizing-content",
            )}
            value={text}
          />
        </div>
        <div className={clsx("w-full flex justify-end mt-4")}>
          <button
            className={clsx(
              "px-4 py-2",
              "bg-blue-500 text-white rounded hover:bg-blue-600",
              "disabled:bg-gray-400 disabled:cursor-not-allowed",
            )}
            onClick={onClick}
            disabled={isLoading}
          >
            getResponse
          </button>
        </div>
      </div>
    </div>
  );
}
