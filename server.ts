/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set higher payload size limits for handling image transmissions
  app.use(express.json({ limit: '20mb' }));

  // API router / routes must be registered BEFORE Vite middleware
  app.post('/api/generate-sticker', async (req, res) => {
    try {
      const { prompt, stylePreset } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: 'A search or design prompt is required.' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return res.status(400).json({
          error: 'GEMINI_API_KEY is not configured in your secrets. Please select the Settings icon inside AI Studio and configure "GEMINI_API_KEY" under the Secrets drawer, or proceed with manual photo uploads and drawing tools below.'
        });
      }

      // Lazy-initialize the official @google/genai client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Craft an ultra-premium sticker style prompt based on user input
      let styledPrompt = `sticker style, isolated subject, ${prompt}`;
      
      switch (stylePreset) {
        case 'kawaii':
          styledPrompt += ', adorable chibi kawaii 3D cartoon, soft lighting, vibrant pastel colors, clean white background, vinyl sticker outline';
          break;
        case 'retro':
          styledPrompt += ', retro 1930s rubberhose cartoon illustration, bold ink outlines, halftone shader, vintage colors, clean white background, die-cut sticker look';
          break;
        case 'neon-cyber':
          styledPrompt += ', futuristic cyberpunk neon vaporwave illustration, glowing wireframe details, rich dark contrasting background, bold sticker outline';
          break;
        case 'comic':
          styledPrompt += ', pop art comic book illustration, dot screen pattern, bold outlines, vivid solid colors, action speech bubble motif, white sticker background';
          break;
        case 'pixel':
          styledPrompt += ', 16-bit beautiful retro pixel art sticker, cute character design, clean outline, isolated on plain white background';
          break;
        case 'clay':
          styledPrompt += ', adorable claymation figurine, hand-sculpted plasticine, cute 3D model, professional studio lighting, plain white background, die-cut outline';
          break;
        default:
          styledPrompt += ', vibrant graphic illustration, sharp clean vector design, bold outline, isolated on a plain white background, sticker style cutout';
      }

      console.log(`Generating sticker with prompt: "${styledPrompt}" using 'gemini-2.5-flash-image'`);

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: styledPrompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: '1:1',
          },
        },
      });

      let base64Image: string | null = null;

      if (response?.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (!base64Image) {
        return res.status(500).json({
          error: 'No image data returned from Gemini. Try rephrasing your sticker instruction or style.'
        });
      }

      return res.json({
        success: true,
        imageData: `data:image/png;base64,${base64Image}`,
        engineeredPrompt: styledPrompt,
      });

    } catch (error: any) {
      console.error('Error generating AI sticker:', error);
      return res.status(500).json({
        error: error.message || 'An unexpected error occurred while generating your sticker.'
      });
    }
  });

  // Vite middleware for development, serving static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express Server booted successfully on http://localhost:${PORT}`);
  });
}

startServer();
