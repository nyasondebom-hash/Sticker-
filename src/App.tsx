/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  getPacks, 
  savePack, 
  saveSticker, 
  deletePack, 
  deleteSticker 
} from './utils/db';
import { StickerPack, StickerItem } from './types';
import { CLIPARTS } from './utils/cliparts';
import StickerCanvas from './components/StickerCanvas';
import StickerPackManager from './components/StickerPackManager';
import AiStickerForm from './components/AiStickerForm';
import GuideHub from './components/GuideHub';
import { 
  Layers, Sparkles, Upload, Scissors, Smartphone, 
  Download, HelpCircle, Package, Heart, RefreshCcw, Check 
} from 'lucide-react';

export default function App() {
  const [packs, setPacks] = useState<StickerPack[]>([]);
  const [importedImage, setImportedImage] = useState<string | null>(null);
  const [dragOverlay, setDragOverlay] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load packs from IndexedDB on startup
  useEffect(() => {
    async function loadWorkspace() {
      try {
        setIsLoading(true);
        let currentPacks = await getPacks();

        // If newly loaded database with 0 items, pre-populate our gorgeous "Starter Pack"
        if (currentPacks.length === 0) {
          const starterPackId = `pack_starter_${Date.now()}`;
          const starterPack: StickerPack = {
            id: starterPackId,
            name: 'Starter Mascot Pack',
            author: 'Sticker Studio',
            stickers: [],
            createdAt: new Date().toISOString()
          };
          
          await savePack(starterPack);

          // We draw the Royal Crown SVGs and Boom Speech on Canvas to save as actual starting stickers!
          const convertSvgToPngSticker = (svgStr: string, name: string): Promise<StickerItem> => {
            return new Promise((resolve) => {
              const canvas = document.createElement('canvas');
              canvas.width = 512;
              canvas.height = 512;
              const ctx = canvas.getContext('2d')!;

              const img = new Image();
              const cleanSvg = svgStr.replace(/\s+/g, ' ');
              img.src = `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;
              
              img.onload = () => {
                // Setup Sticker Drop Shadow
                ctx.save();
                ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
                ctx.shadowBlur = 10;
                ctx.shadowOffsetX = 3;
                ctx.shadowOffsetY = 4;

                // Setup sticker thick mask outline
                const radius = 15;
                const maskCanvas = document.createElement('canvas');
                maskCanvas.width = 512;
                maskCanvas.height = 512;
                const mCtx = maskCanvas.getContext('2d')!;
                // Draw graphic in center
                mCtx.drawImage(img, 106, 106, 300, 300);
                mCtx.globalCompositeOperation = 'source-in';
                mCtx.fillStyle = '#FFFFFF';
                mCtx.fillRect(0, 0, 512, 512);

                for (let angle = 0; angle < 360; angle += 15) {
                  const rad = (angle * Math.PI) / 180;
                  const ox = Math.cos(rad) * radius;
                  const oy = Math.sin(rad) * radius;
                  ctx.drawImage(maskCanvas, ox, oy);
                }
                ctx.restore();

                // Draw central graphics subject
                ctx.drawImage(img, 106, 106, 300, 300);
                
                resolve({
                  id: `stk_${name.toLowerCase()}_${Date.now()}`,
                  name: name,
                  packId: starterPackId,
                  imageData: canvas.toDataURL('image/png'),
                  createdAt: new Date().toISOString()
                });
              };
              img.onerror = () => {
                // Return generic fallback representation if image compilation fails
                resolve({
                  id: `stk_fallback_${Date.now()}`,
                  name,
                  packId: starterPackId,
                  imageData: '',
                  createdAt: new Date().toISOString()
                });
              };
            });
          };

          // Compile two beautiful starting stickers
          const crownSvg = CLIPARTS.find(c => c.id === 'hat_crown')?.svgString || '';
          const boomSvg = CLIPARTS.find(c => c.id === 'comic_speech_pow')?.svgString || '';

          const s1 = await convertSvgToPngSticker(crownSvg, 'Royal Crown');
          const s2 = await convertSvgToPngSticker(boomSvg, 'Comic Blast');

          if (s1.imageData) await saveSticker(s1);
          if (s2.imageData) await saveSticker(s2);

          currentPacks = await getPacks();
        }

        setPacks(currentPacks);
      } catch (err) {
        console.error('Error pre-populating database:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadWorkspace();
  }, []);

  // Sync back state
  const handleReloadData = async () => {
    const freshPacks = await getPacks();
    setPacks(freshPacks);
  };

  // Create Pack handler
  const handleCreatePack = (name: string, author: string): string => {
    const newPackId = `pack_${Date.now()}`;
    const newPack: StickerPack = {
      id: newPackId,
      name,
      author,
      stickers: [],
      createdAt: new Date().toISOString()
    };
    
    savePack(newPack).then(() => {
      handleReloadData();
    });
    return newPackId;
  };

  // Delete Pack handler
  const handleDeletePack = async (packId: string) => {
    await deletePack(packId);
    await handleReloadData();
  };

  // Add Sticker to database
  const handleAddSticker = async (imageData: string, packId: string, stickerName: string) => {
    const newSticker: StickerItem = {
      id: `stk_${Date.now()}`,
      name: stickerName,
      packId,
      imageData,
      createdAt: new Date().toISOString()
    };
    await saveSticker(newSticker);
    await handleReloadData();
  };

  // Delete individual sticker
  const handleDeleteSticker = async (stickerId: string) => {
    await deleteSticker(stickerId);
    await handleReloadData();
  };

  // Drag & drop file processing
  const handleFileImport = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Only standard photo image uploads (PNG, JPG, WEBP) are supported for sticker creations.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImportedImage(e.target.result as string);
        // Toggle over to layers view to let them position immediately
        const scrollTarget = document.getElementById('sticker-workspace-hub');
        if (scrollTarget) {
          scrollTarget.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverlay(true);
  };

  const handleDragLeave = () => {
    setDragOverlay(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverlay(false);
    if (e.dataTransfer.files?.length > 0) {
      handleFileImport(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileImport(e.target.files[0]);
    }
  };

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-[#6366f1] via-[#a855f7] to-[#ec4899] text-white font-sans pb-16 transition-all"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* 1. Drag & Drop Floating Overlay */}
      {dragOverlay && (
        <div 
          className="fixed inset-0 bg-purple-900/40 backdrop-blur-md z-[99999] flex flex-col items-center justify-center p-6 border-4 border-dashed border-white/50 rounded-lg pointer-events-none"
          onDragLeave={handleDragLeave}
        >
          <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-8 text-center max-w-sm border border-white/30 shadow-2xl flex flex-col items-center text-white">
            <Upload className="w-14 h-14 text-white animate-bounce mb-3.5" />
            <h3 className="font-bold text-lg mb-1">Import Photo as Sticker Layer</h3>
            <p className="text-xs text-white/80">Release mouse to instantly drop this picture subject into your active workspace canvas!</p>
          </div>
        </div>
      )}

      {/* 2. Sleek Branding Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20 py-5 px-6 shadow-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Scissors className="w-5 h-5 logo-icon rotate-45 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight leading-none">
                WhatsApp Sticker Maker
              </h1>
              <p className="text-[10px] text-white/60 font-semibold uppercase tracking-wider mt-1.5">
                Full-Stack AI Creator Studio
              </p>
            </div>
          </div>

          {/* Quick upload input actions */}
          <div className="flex items-center gap-3">
            <label className="bg-white/15 hover:bg-white/25 border border-white/20 py-1.5 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-md text-white">
              <Upload className="w-4 h-4 text-white/85" />
              <span>Import Photo Layer</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </label>
            <span className="text-[10px] text-white/70 font-medium hidden sm:inline-block bg-white/10 py-1 px-2.5 rounded-lg border border-white/10">
              Drag & Drop file anywhere
            </span>
          </div>

        </div>
      </header>

      {/* 3. Main Workspace Container Grid */}
      <main className="max-w-7xl mx-auto px-6 mt-8">
        
        {/* Loader panel during IndexedDB compilation checks */}
        {isLoading ? (
          <div className="py-24 text-center max-w-sm mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-xl text-white">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin mx-auto mb-4" />
            <h4 className="font-bold text-sm">Setting up sticker engines...</h4>
            <p className="text-xs text-white/70 mt-1">Bootstrapping IndexedDB and compile-rendering starter collections.</p>
          </div>
        ) : (
          <div className="space-y-10">
            
            {/* Split row: Left AI synthesis form, Right Canvas Workspace */}
            <div id="sticker-workspace-hub">
              <StickerCanvas
                importedImage={importedImage}
                onClearImport={() => setImportedImage(null)}
                packs={packs}
                onAddSticker={handleAddSticker}
                onCreatePack={handleCreatePack}
              />
            </div>

            {/* AI Generator Banner Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Form Input for design requests */}
              <div className="md:col-span-4">
                <AiStickerForm onImageGenerated={(data) => setImportedImage(data)} />
              </div>
              
              {/* Help & Guidelines column */}
              <div className="md:col-span-8">
                <GuideHub />
              </div>
            </div>

            {/* 4. Bottom Row: Personal Gallery and Sticker packs Organizer */}
            <div className="border-t border-white/10 pt-10">
              <StickerPackManager
                packs={packs}
                onDeletePack={handleDeletePack}
                onDeleteSticker={handleDeleteSticker}
              />
            </div>

          </div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="mt-16 text-center border-t border-white/10 pt-8 pb-4 text-[11px] text-white/50 font-medium">
        <p className="flex items-center justify-center gap-1">
          <span>Sticker Maker Studio</span>
          <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 animate-pulse" />
          <span>powered by Google Gemini & Antigravity</span>
        </p>
        <p className="text-[10px] mt-1 text-white/40">All stickers are stored 100% locally in secure sandbox client-side DB storage.</p>
      </footer>
    </div>
  );
}
