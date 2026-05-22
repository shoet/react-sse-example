import { Hono } from "hono";
import { handle, streamHandle } from "hono/aws-lambda";
import { cors } from "hono/cors";
import { streamText } from "hono/streaming";

const app = new Hono();

app.use(cors());

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/stream", (c) => {
  return streamText(c, async (stream) => {
    let response: string | undefined;
    (async () => {
      response = await getResponse();
    })();
    while (true) {
      await new Promise((res) => setTimeout(res, 100));
      stream.write(": ping\n\n");
      if (response) {
        stream.write(`data: ${response}\n\n`);
        break;
      }
    }
  });
});

// export const handler = handle(app);
export const handler = streamHandle(app);

async function getResponse() {
  await new Promise((res) => {
    setTimeout(res, 30 * 1000);
  });
  return "this is response.";
}
