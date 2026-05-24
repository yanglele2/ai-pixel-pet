import type { PixelPet } from "../domain/types";
import { type OpenAIProxyConfig, postJson } from "./openaiProxy";

export interface ImageGenAdapter {
  createPixelPetFromReference(input: {
    imageDataUrl: string;
    fileName: string;
    petName: string;
  }): Promise<Omit<PixelPet, "actions">>;
}

export class MockImageGenAdapter implements ImageGenAdapter {
  async createPixelPetFromReference(input: {
    imageDataUrl: string;
    fileName: string;
    petName: string;
  }): Promise<Omit<PixelPet, "actions">> {
    await wait(280);
    const name = input.petName.trim() || "像素小狗";

    return {
      petId: `pet_${Date.now()}`,
      name,
      referenceImageDataUrl: input.imageDataUrl,
      basePrompt: `A cute pixel art pet inspired by ${input.fileName}, round eyes, compact sticker body, transparent background.`,
      style: "cute pixel art",
      createdAt: new Date().toISOString()
    };
  }
}

interface ProxyPetResponse {
  petId: string;
  name: string;
  basePrompt: string;
  generatedImageDataUrl: string;
  model: string;
  quality: string;
}

export class RealImageGenAdapter implements ImageGenAdapter {
  private readonly fallback = new MockImageGenAdapter();

  constructor(private readonly config: OpenAIProxyConfig) {}

  async createPixelPetFromReference(input: {
    imageDataUrl: string;
    fileName: string;
    petName: string;
  }): Promise<Omit<PixelPet, "actions">> {
    try {
      const result = await postJson<ProxyPetResponse>(this.config, "/api/image/pet", input);
      return {
        petId: result.petId,
        name: result.name,
        referenceImageDataUrl: input.imageDataUrl,
        generatedImageDataUrl: result.generatedImageDataUrl,
        basePrompt: `${result.basePrompt}\nGenerated with ${result.model} (${result.quality}).`,
        style: "cute pixel art",
        createdAt: new Date().toISOString()
      };
    } catch {
      return this.fallback.createPixelPetFromReference(input);
    }
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("FileReader returned a non-string result."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
