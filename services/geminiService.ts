
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { TransformState } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  /**
   * PURIFICAZIONE TOTALE: Elimina sporco, cantiere, cavi e imperfezioni.
   */
  async cleanImage(roomBase64: string): Promise<string | null> {
    const prompt = `
      TASK: ARCHITECTURAL PURIFICATION - TOTAL RESTORATION.
      Analyze the input for any "dirty" artifacts, construction debris, or visual noise.
      
      MANDATORY REMOVAL (ZERO TOLERANCE):
      1. CABLES: Remove EVERY dangling wire, floor conduit, or wall-protruding cable.
      2. CONSTRUCTION: Remove buckets, ladders, tape, scrap wood, and plastic sheets.
      3. DIRT/DUST: Remove sawdust, scuff marks, floor stains, and airborne particles.
      4. UNFINISHED WALLS: Smooth out patches, holes, and uneven textures to look like finished plaster.
      
      OUTPUT: A hyper-clean, pixel-perfect architectural photograph ready for high-end real estate listing.
    `;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: roomBase64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
      config: { temperature: 0.05 }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  }

  /**
   * BACK-END 3D SCAN: Reconstucts the room volume and vanishing points.
   */
  async scanScene(roomBase64: string): Promise<string> {
    const response: GenerateContentResponse = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { text: "SPATIAL 3D RECONSTRUCTION: Extract the precise floor plane, wall intersection lines, and vanishing points. Create a conceptual 3D mesh map of this room. Identify the light sources (Kelvin, Intensity) to ensure perfect integration." },
          { inlineData: { data: roomBase64.split(',')[1], mimeType: 'image/jpeg' } }
        ]
      }
    });
    return response.text;
  }

  /**
   * RENDER DI PRECISIONE: Inserisce l'oggetto nel volume 3D calcolato.
   */
  async renderRealisticScene(
    roomBase64: string, 
    furnitureBase64: string, 
    transform: TransformState,
    spatialScan: string
  ): Promise<string | null> {
    const prompt = `
      TASK: PRECISION BACK-END 3D COMPOSITING.
      Inject the Furniture Asset (Image 2) into the 3D reconstructed volume of the Room (Image 1).
      
      USE THE FOLLOWING SPATIAL MAP:
      ${spatialScan}

      EXACT TRANSFORMATION COORDINATES:
      - POS X: ${transform.x}% of horizontal span.
      - POS Y: ${transform.y}% of vertical span.
      - DEPTH (Z): ${transform.z}px axial shift.
      - SCALE: ${transform.scale}x multiplier.
      - ROTATION Y (Vertical): ${transform.rotateY} degrees.
      - ROTATION X (Tilt): ${transform.rotateX} degrees.
      - ROTATION Z (Spin): ${transform.rotateZ} degrees.

      CRITICAL RENDERING REQUIREMENTS:
      1. AXIAL ACCURACY: The object MUST follow the X, Y, Z axes defined by the room's vanishing points.
      2. PHYSICAL GROUNDING: Base contact must generate soft ambient shadows and matching floor reflections.
      3. CLEANLINESS: Any residual debris from the room background around the furniture must be removed during the render.
      4. LIGHT SYNCHRONIZATION: Match shadows exactly to the room's primary light sources.
      
      RENDER THE FINAL COMPOSITE IMAGE.
    `;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: roomBase64.split(',')[1], mimeType: 'image/jpeg' } },
          { inlineData: { data: furnitureBase64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
      config: { temperature: 0.1 }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  }
}
