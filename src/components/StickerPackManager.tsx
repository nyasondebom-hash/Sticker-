/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layers, Trash2, Download, Package, Calendar, User, Eye, AlertCircle, Copy, Link, Check } from 'lucide-react';
import { StickerPack, StickerItem } from '../types';

interface StickerPackManagerProps {
  packs: StickerPack[];
  onDeletePack: (packId: string) => void;
  onDeleteSticker: (stickerId: string) => void;
}

export default function StickerPackManager({ 
  packs, 
  onDeletePack, 
  onDeleteSticker 
}: StickerPackManagerProps) {
  const [expandedPackId, setExpandedPackId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleExpandPack = (packId: string) => {
    setExpandedPackId(expandedPackId === packId ? null : packId);
  };

  const handleCopySticker = (item: StickerItem) => {
    // Write base64 image data to clipboard if supported, or just copy download link
    try {
      navigator.clipboard.writeText(item.imageData);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const downloadSticker = (sticker: StickerItem) => {
    const link = document.createElement('a');
    link.download = `${sticker.name.replace(/\s+/g, '_')}_sticker.webp`;
    link.href = sticker.imageData;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 shadow-xl text-white">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/20 text-white rounded-lg border border-white/10">
            <Package className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-semibold text-white">My Custom Sticker Packs</h3>
        </div>
        <span className="text-xs font-mono font-medium bg-white/10 text-white/80 py-1 px-2.5 rounded-full border border-white/10">
          {packs.length} packs
        </span>
      </div>

      {packs.length === 0 ? (
        <div className="text-center py-12 px-6 border-2 border-dashed border-white/10 rounded-2xl bg-white/5 text-white/60">
          <Package className="w-12 h-12 text-white/40 mx-auto mb-3 stroke-[1.5]" />
          <h4 className="font-semibold text-sm text-white mb-1">Sticker Organizer is empty</h4>
          <p className="text-[11px] max-w-xs mx-auto text-white/50 leading-normal">
            Design your first custom composite vector sticker in the workshop above, select a pack, and save it to starting compiling your collection!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {packs.map((pack) => {
            const isExpanded = expandedPackId === pack.id;
            const size = pack.stickers.length;

            return (
              <div 
                key={pack.id} 
                className={`border rounded-2xl overflow-hidden transition-all ${
                  isExpanded ? 'border-white/30 bg-white/10 shadow-lg' : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                }`}
              >
                {/* Pack Header Panel */}
                <div 
                  onClick={() => toggleExpandPack(pack.id)}
                  className="p-4 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Tiny visual pre-indicator representing pack content */}
                    <div className="w-11 h-11 bg-white/15 text-white/60 rounded-xl flex items-center justify-center shrink-0 border border-white/20 relative overflow-hidden shadow-inner font-mono">
                      {pack.stickers.length > 0 ? (
                        <img 
                          src={pack.stickers[0].imageData} 
                          alt="Cover" 
                          className="w-full h-full object-contain p-0.5"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Layers className="w-5 h-5 text-white/60" />
                      )}
                      {size > 0 && (
                        <div className="absolute right-0.5 bottom-0.5 bg-black/60 text-white text-[9px] font-bold px-1 rounded-sm">
                          {size}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-white truncate">{pack.name}</h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/70 mt-1">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-white/50" />
                          <span className="truncate">{pack.author}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-white/50" />
                          <span>{new Date(pack.createdAt).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pack controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Are you absolutely sure you want to delete the whole pack "${pack.name}"? This will delete all ${size} stickers inside.`)) {
                          onDeletePack(pack.id);
                        }
                      }}
                      className="p-2 bg-white/10 hover:bg-red-500/30 text-white hover:text-red-300 rounded-xl cursor-pointer border border-white/10"
                      title="Delete whole Pack"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="text-white/60">
                      {isExpanded ? (
                        <span className="text-[10px] font-bold uppercase py-1 px-2.5 bg-white text-purple-600 rounded-lg shadow-sm">Hide</span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase py-1 px-2.5 bg-white/10 hover:bg-white/15 text-white rounded-lg border border-white/10">View Pack</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pack EXPANDED GRID */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/10 bg-transparent">
                    {pack.stickers.length === 0 ? (
                      <div className="py-8 text-center text-xs text-white/60 flex flex-col items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-white/40" />
                        <span>This pack has no stickers yet. Save a custom design in the editor above!</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 pt-3">
                        {pack.stickers.map((sticker) => (
                          <div 
                            key={sticker.id} 
                            className="group bg-white/10 border border-white/10 rounded-2xl p-2.5 flex flex-col justify-between items-center transition-all hover:border-white/30 hover:bg-white/15 hover:shadow-md relative"
                          >
                            {/* Sticker Graphic Container */}
                            <div className="w-full aspect-square rounded-xl flex items-center justify-center p-1 overflow-hidden select-none mb-2 border border-white/10 relative">
                              {/* Soft shadow look mockup */}
                              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                              <img 
                                src={sticker.imageData} 
                                alt={sticker.name} 
                                className="w-full h-full object-contain drop-shadow-md select-none pointer-events-none hover:scale-105 transition-transform"
                                referrerPolicy="no-referrer"
                              />
                            </div>

                            {/* Sticker name */}
                            <span className="text-[10px] font-semibold text-white/90 truncate max-w-full mb-2">
                              {sticker.name}
                            </span>

                            {/* Option buttons */}
                            <div className="flex gap-1.5 w-full shrink-0">
                              <button
                                type="button"
                                onClick={() => downloadSticker(sticker)}
                                className="flex-1 py-1 text-[10px] font-bold bg-white text-purple-600 rounded-lg text-center cursor-pointer transition-all flex items-center justify-center gap-0.5 hover:bg-purple-50"
                                title="Download transparent WebP"
                              >
                                <Download className="w-3 h-3" />
                                <span>Get</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopySticker(sticker)}
                                className="p-1 px-1.5 bg-white/10 border border-white/10 text-white/80 hover:text-white rounded-lg cursor-pointer hover:bg-white/15"
                                title="Copy Base64 source string"
                              >
                                {copiedId === sticker.id ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm('Delete this sticker from your local gallery pack?')) {
                                    onDeleteSticker(sticker.id);
                                  }
                                }}
                                className="p-1 px-1.5 bg-red-500/20 text-red-200 hover:bg-red-500/40 border border-red-500/20 rounded-lg cursor-pointer"
                                title="Delete Sticker"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
