import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
loadEnvFile(join(root, ".env.local"));
loadEnvFile(join(root, ".env"));

const port = Number(process.env.OPENAI_PROXY_PORT ?? 8787);
const apiKey = process.env.OPENAI_API_KEY;
const imageModel = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1-mini";
const imageQuality = process.env.OPENAI_IMAGE_QUALITY ?? "low";
const realtimeModel = process.env.OPENAI_REALTIME_MODEL ?? "gpt-realtime-mini";

const server = createServer(async (request, response) => {
  setCors(response);

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  try {
    if (request.method === "GET" && request.url === "/health") {
      sendJson(response, 200, {
        ok: true,
        imageModel,
        imageQuality,
        realtimeModel,
        hasApiKey: Boolean(apiKey)
      });
      return;
    }

    if (!apiKey) {
      sendJson(response, 503, { error: "OPENAI_API_KEY is not configured." });
      return;
    }

    if (request.method === "POST" && request.url === "/api/image/pet") {
      const body = await readJson(request);
      const prompt = [
        "Create a cute pixel art desktop pet sprite sheet from the uploaded reference.",
        `Pet name: ${String(body.petName ?? "像素小狗")}.`,
        "Subject should preserve the reference animal's overall color, face impression, and friendly mood.",
        "Make one horizontal 4-frame sprite sheet: idle breathing, sit, lie down, happy tail wag.",
        "Crisp 32-bit pixel art, transparent-sticker feeling, no text, no watermark."
      ].join("\n");
      const image = await generateImage(prompt);

      sendJson(response, 200, {
        petId: `pet_${Date.now()}`,
        name: String(body.petName ?? "像素小狗").trim() || "像素小狗",
        basePrompt: prompt,
        generatedImageDataUrl: image.dataUrl,
        model: imageModel,
        quality: imageQuality
      });
      return;
    }

    if (request.method === "POST" && request.url === "/api/image/action-pack") {
      const body = await readJson(request);
      const actionKey = String(body.actionKey ?? `custom_${Date.now()}`);
      const description = String(body.description ?? "a cute custom pet action");
      const prompt = [
        "Create a cute pixel art desktop pet action sprite sheet.",
        `Action key: ${actionKey}.`,
        `Action description: ${description}.`,
        `Character consistency prompt: ${String(body.basePrompt ?? "cute pixel art pet")}.`,
        "Make one horizontal 4-8 frame sprite sheet with even frame spacing.",
        "Crisp 32-bit pixel art, transparent-sticker feeling, no text, no watermark."
      ].join("\n");
      const image = await generateImage(prompt);

      sendJson(response, 200, {
        actionKey,
        spriteUrl: image.dataUrl,
        model: imageModel,
        quality: imageQuality
      });
      return;
    }

    if (request.method === "POST" && request.url === "/api/realtime/session") {
      const upstream = await fetch("https://api.openai.com/v1/realtime/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: realtimeModel,
          modalities: ["text", "audio"],
          instructions:
            "You are the intent layer for a cute pixel desktop pet. Convert user speech into set_action or learn_new_action tool-style intent JSON."
        })
      });

      const payload = await upstream.json();
      sendJson(response, upstream.status, payload);
      return;
    }

    sendJson(response, 404, { error: "Not found." });
  } catch (error) {
    sendJson(response, 500, { error: error instanceof Error ? error.message : "Unknown server error." });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`OpenAI proxy listening on http://127.0.0.1:${port}`);
  console.log(`Image model: ${imageModel} (${imageQuality})`);
  console.log(`Realtime model: ${realtimeModel}`);
});

async function generateImage(prompt) {
  const upstream = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: imageModel,
      prompt,
      quality: imageQuality,
      size: "1024x1024"
    })
  });
  const payload = await upstream.json();

  if (!upstream.ok) {
    throw new Error(payload?.error?.message ?? `Image generation failed with ${upstream.status}.`);
  }

  const first = payload?.data?.[0];
  if (first?.b64_json) {
    return { dataUrl: `data:image/png;base64,${first.b64_json}` };
  }
  if (first?.url) {
    return { dataUrl: first.url };
  }
  throw new Error("Image generation returned no image payload.");
}

function loadEnvFile(path) {
  if (!existsSync(path)) {
    return;
  }

  const text = readFileSync(path, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const index = trimmed.indexOf("=");
    if (index === -1) {
      continue;
    }
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function setCors(response) {
  response.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1:5173");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let data = "";
    request.on("data", (chunk) => {
      data += chunk;
    });
    request.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}
