/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StickerLayer {
  id: string;
  type: 'image' | 'text' | 'emoji' | 'clipart';
  src?: string; // used for uploaded images or clipart svgs
  text?: string;
  emoji?: string;
  x: number; // percentage or absolute pixel in 512x512 space
  y: number;
  width: number;
  height: number;
  rotation: number; // in degrees
  color?: string; // for text coloring
  strokeColor?: string; // for text outline
  strokeWidth?: number; // for text outline width
  fontFamily?: string;
  opacity?: number;
}

export interface DrawingPath {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export interface StickerItem {
  id: string;
  name: string;
  packId: string;
  imageData: string; // Base64 png/webp image data
  createdAt: string;
}

export interface StickerPack {
  id: string;
  name: string;
  author: string;
  stickers: StickerItem[];
  createdAt: string;
}
