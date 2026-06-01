/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Type, Image as ImageIcon, Smile, Paintbrush, Trash2, Undo, 
  RotateCcw, Copy, Layers, Download, ChevronUp, ChevronDown, Check,
  Sparkles, Maximize, Scissors, ShieldAlert, ArrowUpCircle, Eye, Sliders, Eraser
} from 'lucide-react';
import { StickerLayer, DrawingPath, StickerPack, StickerItem } from '../types';
import { CLIPARTS, svgToDataUrl, ClipartItem } from '../utils/cliparts';

interface StickerCanvasProps {
  importedImage: string | null;
  onClearImport: () => void;
  packs: StickerPack[];
  onAddSticker: (imageData: string, packId: string, stickerName: string) => void;
  onCreatePack: (name: string, author: string) => string;
}

const FONTS = [
  { id: 'font-sans', name: 'Standard Sans', family: '"Inter", sans-serif' },
  { id: 'font-display', name: 'Space Tech', family: '"Space Grotesk", sans-serif' },
  { id: 'font-mono', name: 'JetBrains Mono', family: '"JetBrains Mono", monospace' },
  { id: 'font-playfair', name: 'Elegant Serif', family: '"Playfair Display", serif' },
  { id: 'font-comic', name: 'Comic Rounded', family: '"Comic Sans MS", cursive, sans-serif' }
];

const PRESET_COLORS = [
  '#FFFFFF', '#1F2937', '#EF4444', '#F97316', '#FBBF24', 
  '#10B981', '#365314', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899'
];

interface ClipartCategory {
  id: string;
  name: string;
}

const CATEGORIES: ClipartCategory[] = [
  { id: 'glasses', name: 'Shades & Glasses' },
  { id: 'hats', name: 'Hats & Bows' },
  { id: 'decorations', name: 'Expressions & Sparks' },
  { id: 'comic', name: 'Comic Speech Bubbles' }
];

const PRESET_EMOJIS = ['😂', '🔥', '🚀', '💀', '😱', '😍', '👀', '✨', '💯', '👑', '🎉', '💩', '🍔', '🍺', '💔', '🦄', '😸'];

export default function StickerCanvas({ 
  importedImage, 
  onClearImport, 
  packs, 
  onAddSticker,
  onCreatePack
}: StickerCanvasProps) {
  // Layer list
  const [layers, setLayers] = useState<StickerLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  
  // Brush drawing state
  const [activeTab, setActiveTab] = useState<'upload' | 'paint' | 'text' | 'clipart'>('upload');
  const [drawingPaths, setDrawingPaths] = useState<DrawingPath[]>([]);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[] | null>(null);
  const [brushColor, setBrushColor] = useState('#EF4444');
  const [brushWidth, setBrushWidth] = useState(8);
  const [eraserMode, setEraserMode] = useState(false);

  // Sticker configuration options
  const [outlineColor, setOutlineColor] = useState('#FFFFFF');
  const [outlineWidth, setOutlineWidth] = useState(15); // pixels
  const [shadowColor, setShadowColor] = useState('rgba(0, 0, 0, 0.16)');
  const [shadowBlur, setShadowBlur] = useState(10);
  const [cutoutOpacity, setCutoutOpacity] = useState(1);

  // Layer editing states
  const [textInput, setTextInput] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textStrokeColor, setTextStrokeColor] = useState('#1F2937');
  const [textStrokeWidth, setTextStrokeWidth] = useState(4);
  const [textFont, setTextFont] = useState('"Space Grotesk", sans-serif');

  // Pack saving states
  const [selectedPackId, setSelectedPackId] = useState('');
  const [stickerName, setStickerName] = useState('My Sticker');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Pack creation modal inside canvas
  const [showPackCreationModal, setShowPackCreationModal] = useState(false);
  const [newPackName, setNewPackName] = useState('');
  const [newPackAuthor, setNewPackAuthor] = useState('');

  // Refs
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [isDraggingWorkspace, setIsDraggingWorkspace] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Initialize selected pack
  useEffect(() => {
    if (packs.length > 0 && !selectedPackId) {
      setSelectedPackId(packs[0].id);
    }
  }, [packs, selectedPackId]);

  // Handle uploaded subject image
  useEffect(() => {
    if (importedImage) {
      // Clear existing layers if importing a fresh base subject, or append it!
      // To feel premium, let's append it as the primary base layer.
      const newLayer: StickerLayer = {
        id: `img_${Date.now()}`,
        type: 'image',
        src: importedImage,
        x: 256,
        y: 256,
        width: 320,
        height: 320,
        rotation: 0,
        opacity: 1
      };
      setLayers(prev => [newLayer, ...prev]);
      setSelectedLayerId(newLayer.id);
      onClearImport(); // consume
    }
  }, [importedImage, onClearImport]);

  // Pointer dragging dynamics
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!workspaceRef.current) return;
    
    const rect = workspaceRef.current.getBoundingClientRect();
    // Translate client coordinates relative to the 512x512 logical resolution
    const x = ((e.clientX - rect.left) / rect.width) * 512;
    const y = ((e.clientY - rect.top) / rect.height) * 512;

    if (activeTab === 'paint') {
      // Paint brushing path
      e.preventDefault();
      setCurrentPath([{ x, y }]);
      return;
    }

    // Select layer logic by clicking inside target box
    // Search backward to select foremost layer first
    let clickedLayer: StickerLayer | null = null;
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      const hw = layer.width / 2;
      const hh = layer.height / 2;
      if (Math.abs(x - layer.x) <= hw && Math.abs(y - layer.y) <= hh) {
        clickedLayer = layer;
        break;
      }
    }

    if (clickedLayer) {
      setSelectedLayerId(clickedLayer.id);
      setIsDraggingWorkspace(true);
      setDragOffset({
        x: x - clickedLayer.x,
        y: y - clickedLayer.y
      });
    } else {
      setSelectedLayerId(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!workspaceRef.current) return;
    const rect = workspaceRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 512;
    const y = ((e.clientY - rect.top) / rect.height) * 512;

    if (activeTab === 'paint' && currentPath) {
      e.preventDefault();
      setCurrentPath(prev => prev ? [...prev, { x, y }] : [{ x, y }]);
      return;
    }

    if (isDraggingWorkspace && selectedLayerId) {
      e.preventDefault();
      setLayers(prev => prev.map(layer => {
        if (layer.id === selectedLayerId) {
          // Clamp dragging bounds slightly to avoid throwing objects out of boundary
          return {
            ...layer,
            x: Math.max(-50, Math.min(562, x - dragOffset.x)),
            y: Math.max(-50, Math.min(562, y - dragOffset.y))
          };
        }
        return layer;
      }));
    }
  };

  const handlePointerUp = () => {
    if (activeTab === 'paint' && currentPath) {
      const newPath: DrawingPath = {
        id: `stroke_${Date.now()}`,
        points: currentPath,
        color: eraserMode ? 'transparent' : brushColor,
        width: brushWidth
      };
      // If eraser, we can filter or remove overlapping drawer points, or append clear paths.
      // Erasing on a vector layer path translates nicely by removing drawing indexes, or solid white mask.
      if (eraserMode) {
        // Simple eraser: delete strokes that intersect with the eraser start
        const startPt = currentPath[0];
        setDrawingPaths(prev => prev.filter(p => {
          const intersects = p.points.some(pt => 
            Math.sqrt(Math.pow(pt.x - startPt.x, 2) + Math.pow(pt.y - startPt.y, 2)) < brushWidth * 1.5
          );
          return !intersects;
        }));
      } else {
        setDrawingPaths(prev => [...prev, newPath]);
      }
      setCurrentPath(null);
    }
    setIsDraggingWorkspace(false);
  };

  // Layers controls
  const handleScaleChange = (scaleVal: number) => {
    if (!selectedLayerId) return;
    setLayers(prev => prev.map(layer => {
      if (layer.id === selectedLayerId) {
        return {
          ...layer,
          width: scaleVal,
          height: scaleVal
        };
      }
      return layer;
    }));
  };

  const handleRotationChange = (deg: number) => {
    if (!selectedLayerId) return;
    setLayers(prev => prev.map(layer => {
      if (layer.id === selectedLayerId) {
        return { ...layer, rotation: deg };
      }
      return layer;
    }));
  };

  const handleOpacityChange = (opacity: number) => {
    if (!selectedLayerId) return;
    setLayers(prev => prev.map(layer => {
      if (layer.id === selectedLayerId) {
        return { ...layer, opacity };
      }
      return layer;
    }));
  };

  const deleteLayer = (id: string) => {
    setLayers(prev => prev.filter(l => l.id !== id));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  const bringToFront = (id: string) => {
    setLayers(prev => {
      const targetIdx = prev.findIndex(l => l.id === id);
      if (targetIdx === -1 || targetIdx === prev.length - 1) return prev;
      const next = [...prev];
      const [item] = next.splice(targetIdx, 1);
      next.push(item);
      return next;
    });
  };

  const sendToBack = (id: string) => {
    setLayers(prev => {
      const targetIdx = prev.findIndex(l => l.id === id);
      if (targetIdx === -1 || targetIdx === 0) return prev;
      const next = [...prev];
      const [item] = next.splice(targetIdx, 1);
      next.unshift(item);
      return next;
    });
  };

  // Creation Triggers
  const handleAddTextLayer = () => {
    if (!textInput.trim()) return;
    const newLayer: StickerLayer = {
      id: `txt_${Date.now()}`,
      type: 'text',
      text: textInput.trim(),
      x: 256,
      y: 256,
      width: 250,
      height: 60,
      rotation: 0,
      color: textColor,
      strokeColor: textStrokeColor,
      strokeWidth: textStrokeWidth,
      fontFamily: textFont,
      opacity: 1
    };
    setLayers(prev => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
    setTextInput('');
  };

  const handleAddClipartLayer = (clipart: ClipartItem) => {
    const dataUrl = svgToDataUrl(clipart.svgString);
    const newLayer: StickerLayer = {
      id: `clip_${Date.now()}`,
      type: 'clipart',
      src: dataUrl,
      x: 256,
      y: 200,
      width: 140,
      height: 140,
      rotation: 0,
      opacity: 1
    };
    setLayers(prev => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
  };

  const handleAddEmojiLayer = (emoji: string) => {
    const newLayer: StickerLayer = {
      id: `emoji_${Date.now()}`,
      type: 'emoji',
      emoji,
      x: 256,
      y: 256,
      width: 100,
      height: 100,
      rotation: 0,
      opacity: 1
    };
    setLayers(prev => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
  };

  const handleCreatePackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackName.trim() || !newPackAuthor.trim()) return;
    const packId = onCreatePack(newPackName.trim(), newPackAuthor.trim());
    setSelectedPackId(packId);
    setNewPackName('');
    setNewPackAuthor('');
    setShowPackCreationModal(false);
  };

  // Undo paint layer stroke
  const undoLastStroke = () => {
    setDrawingPaths(prev => prev.slice(0, -1));
  };

  // Clear all layers
  const clearCanvas = () => {
    if (confirm('Are you sure you want to discard your work on this sticker editing canvas?')) {
      setLayers([]);
      setDrawingPaths([]);
      setSelectedLayerId(null);
    }
  };

  // Convert SVG Clipart String or DOM layers to canvas drawing.
  // Master Export function to package a gorgeous sticker:
  const compileSticker = async (): Promise<string> => {
    // Generate offscreen high-res canvas (Exactly 512x512px)
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 512;
    exportCanvas.height = 512;
    const ctx = exportCanvas.getContext('2d')!;

    // 1. Render all layer subjects (Images, Text, Clipart, Emojis, Drawings) to a secondary canvas first
    const subjectCanvas = document.createElement('canvas');
    subjectCanvas.width = 512;
    subjectCanvas.height = 512;
    const sCtx = subjectCanvas.getContext('2d')!;

    // Draw vector brush strokes onto subjects canvas
    for (const path of drawingPaths) {
      if (path.points.length < 2) continue;
      sCtx.beginPath();
      sCtx.strokeStyle = path.color;
      sCtx.lineWidth = path.width;
      sCtx.lineCap = 'round';
      sCtx.lineJoin = 'round';
      sCtx.moveTo(path.points[0].x, path.points[0].y);
      for (let i = 1; i < path.points.length; i++) {
        sCtx.lineTo(path.points[i].x, path.points[i].y);
      }
      sCtx.stroke();
    }

    // Load and draw all layer objects asynchronously of the layer list
    const loadAndDrawLayers = async () => {
      for (const layer of layers) {
        sCtx.save();
        sCtx.translate(layer.x, layer.y);
        sCtx.rotate((layer.rotation * Math.PI) / 180);
        sCtx.globalAlpha = layer.opacity ?? 1;

        if (layer.type === 'image' || layer.type === 'clipart') {
          if (layer.src) {
            const img = await new Promise<HTMLImageElement>((resolve, reject) => {
              const i = new Image();
              i.crossOrigin = 'anonymous';
              i.onload = () => resolve(i);
              i.onerror = () => reject(new Error('Image load fail'));
              i.src = layer.src!;
            });
            sCtx.drawImage(img, -layer.width / 2, -layer.height / 2, layer.width, layer.height);
          }
        } else if (layer.type === 'text') {
          sCtx.font = `bold ${Math.round(layer.height * 0.7)}px ${layer.fontFamily || 'Inter'}`;
          sCtx.textAlign = 'center';
          sCtx.textBaseline = 'middle';

          // First draw outline stroke if any
          if (layer.strokeColor && layer.strokeWidth) {
            sCtx.strokeStyle = layer.strokeColor;
            sCtx.lineWidth = layer.strokeWidth * 2; // scale stroke
            sCtx.lineJoin = 'round';
            sCtx.strokeText(layer.text || '', 0, 0);
          }
          // Fill main text
          sCtx.fillStyle = layer.color || '#FFFFFF';
          sCtx.fillText(layer.text || '', 0, 0);
        } else if (layer.type === 'emoji') {
          // Render Emojis perfectly on Canvas
          sCtx.font = `${Math.round(layer.width * 0.7)}px serif`;
          sCtx.textAlign = 'center';
          sCtx.textBaseline = 'middle';
          sCtx.fillText(layer.emoji || '', 0, 0);
        }
        sCtx.restore();
      }
    };

    await loadAndDrawLayers();

    // 2. Build the vinyl sticker white outline border
    // Create an alpha mask of the subject canvas
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = 512;
    maskCanvas.height = 512;
    const mCtx = maskCanvas.getContext('2d')!;
    mCtx.drawImage(subjectCanvas, 0, 0);
    // Fill mask with selected outline color, preserving alpha transparency
    mCtx.globalCompositeOperation = 'source-in';
    mCtx.fillStyle = outlineColor;
    mCtx.fillRect(0, 0, 512, 512);

    // 3. Draw outline mask shifted in 36 directions on the final export canvas
    // First setup the Drop Shadow of the outline on export canvas
    ctx.save();
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;

    // Draw the white mask circular shape to compile a thick sticker boundary
    if (outlineWidth > 0) {
      for (let angle = 0; angle < 360; angle += 10) {
        const rad = (angle * Math.PI) / 180;
        const ox = Math.cos(rad) * outlineWidth;
        const oy = Math.sin(rad) * outlineWidth;
        ctx.drawImage(maskCanvas, ox, oy);
      }
    } else {
      // Just draw the mask with standard shadow if outlineWidth is 0
      ctx.drawImage(maskCanvas, 0, 0);
    }
    ctx.restore();

    // 4. Draw the actual original high-res subject layers canvas directly centered on top
    ctx.drawImage(subjectCanvas, 0, 0);

    return exportCanvas.toDataURL('image/png');
  };

  // Trigger Local Save
  const handleSaveToPack = async () => {
    if (!selectedPackId) {
      alert('Please create or select a Sticker Pack in order to save your design!');
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const outputDataUrl = await compileSticker();
      onAddSticker(outputDataUrl, selectedPackId, stickerName);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Sticker processing build failed. Please refresh and retry.');
    } finally {
      setIsSaving(false);
    }
  };

  // Download directly as transparent file formats
  const handleDownloadFile = async (format: 'png' | 'webp') => {
    try {
      const outputDataUrl = await compileSticker();
      // Browser downloads use standard HTML anchors
      const link = document.createElement('a');
      link.download = `${stickerName.replace(/\s+/g, '_')}_sticker.${format}`;
      link.href = outputDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Could not compile sticker file for target download.');
    }
  };

  // Utility to find details of currently selected layer in state
  const selectedLayer = layers.find(l => l.id === selectedLayerId);

  // Dynamic filter for CSS Live Sticker Preview simulating vinyl outline!
  const getLiveOutlineStyle = () => {
    if (outlineWidth === 0) return {};
    // Emulate circular drop shadows to paint a perfect border around complex shapes in CSS!
    const shadowCount = 16;
    let shadows = [];
    for (let i = 0; i < shadowCount; i++) {
      const angle = (i * 2 * Math.PI) / shadowCount;
      const x = Math.round(Math.cos(angle) * (outlineWidth / 1.5));
      const y = Math.round(Math.sin(angle) * (outlineWidth / 1.5));
      shadows.push(`drop-shadow(${x}px ${y}px 0px ${outlineColor})`);
    }
    // Append standard boxy card soft float shadow to the entire vinyl structure
    shadows.push(`drop-shadow(3px 4px 6px rgba(0,0,0,0.18))`);
    return {
      filter: shadows.join(' '),
      opacity: cutoutOpacity
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. Left Editor Controls (Col Span: 5) */}
      <div className="col-span-1 lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl p-5 flex flex-col justify-between text-white">
        <div>
          {/* Tab Selection Row */}
          <div className="flex border-b border-white/10 mb-5 pb-1">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 flex flex-col items-center gap-1 pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-colors ${
                activeTab === 'upload' ? 'border-white text-white' : 'border-transparent text-white/50 hover:text-white/80'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Layers</span>
            </button>
            <button
              onClick={() => setActiveTab('paint')}
              className={`flex-1 flex flex-col items-center gap-1 pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-colors ${
                activeTab === 'paint' ? 'border-white text-white' : 'border-transparent text-white/50 hover:text-white/80'
              }`}
            >
              <Paintbrush className="w-4 h-4" />
              <span>Paint</span>
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`flex-1 flex flex-col items-center gap-1 pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-colors ${
                activeTab === 'text' ? 'border-white text-white' : 'border-transparent text-white/50 hover:text-white/80'
              }`}
            >
              <Type className="w-4 h-4" />
              <span>Sticker Text</span>
            </button>
            <button
              onClick={() => setActiveTab('clipart')}
              className={`flex-1 flex flex-col items-center gap-1 pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-colors ${
                activeTab === 'clipart' ? 'border-white text-white' : 'border-transparent text-white/50 hover:text-white/80'
              }`}
            >
              <Smile className="w-4 h-4" />
              <span>Cliparts</span>
            </button>
          </div>

          {/* TAB CONTENT: UPLOAD & LAYERS */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="bg-white/5 border border-dashed border-white/10 rounded-xl p-4 text-center">
                <span className="block text-xs font-semibold text-white/80 mb-1">Stack Assets Directly</span>
                <span className="block text-[10px] text-white/60 mb-3">Add multiple text modules, emojis, or drawings above</span>
                <div className="text-[11px] text-white font-semibold bg-white/10 rounded-lg border border-white/20 py-1 px-3 inline-block shadow-lg">
                  Pro Designer Mode
                </div>
              </div>

              {/* Layer Stacker Panel */}
              <div>
                <span className="block text-xs font-semibold text-white/70 mb-2 uppercase tracking-wide">
                  Layer Hierarchy ({layers.length})
                </span>
                {layers.length === 0 ? (
                  <div className="p-4 text-center bg-white/5 border border-white/15 rounded-xl text-xs text-white/50">
                    No active sticker layers. Generate an AI image or upload a photo to start layering cliparts!
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {layers.map((layer, index) => (
                      <div 
                        key={layer.id} 
                        onClick={() => setSelectedLayerId(layer.id)}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs border transition-all cursor-pointer ${
                          selectedLayerId === layer.id 
                            ? 'bg-white/20 border-white/40 shadow-md' 
                            : 'bg-white/5 border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] text-white/50 font-mono font-medium">#{index + 1}</span>
                          {layer.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-white/60 shrink-0" />}
                          {layer.type === 'clipart' && <Smile className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          {layer.type === 'text' && <Type className="w-3.5 h-3.5 text-sky-300 shrink-0" />}
                          {layer.type === 'emoji' && <span className="text-sm shrink-0">{layer.emoji}</span>}
                          
                          <span className="font-medium text-white truncate">
                            {layer.type === 'text' ? `"${layer.text}"` : layer.type === 'emoji' ? `Emoji (${layer.emoji})` : layer.type === 'clipart' ? 'Clipart Deco' : 'Subject Photo'}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0 ml-1">
                          <button 
                            title="Bring forward"
                            onClick={(e) => { e.stopPropagation(); bringToFront(layer.id); }}
                            className="p-1 bg-white/10 text-white/80 hover:text-white rounded hover:bg-white/20 cursor-pointer"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button 
                            title="Send backward"
                            onClick={(e) => { e.stopPropagation(); sendToBack(layer.id); }}
                            className="p-1 bg-white/10 text-white/80 hover:text-white rounded hover:bg-white/20 cursor-pointer"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          <button 
                            title="Delete Layer"
                            onClick={(e) => { e.stopPropagation(); deleteLayer(layer.id); }}
                            className="p-1 bg-red-500/20 text-red-200 hover:text-red-100 rounded hover:bg-red-500/40 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB CONTENT: VECTOR PAINT TOOLS */}
          {activeTab === 'paint' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/70 uppercase tracking-wide">
                  Brush Toolkit
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEraserMode(!eraserMode)}
                    className={`flex items-center gap-1 py-1 px-2.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      eraserMode 
                        ? 'bg-red-500/20 text-red-100 border-red-500/30 shadow-inner' 
                        : 'bg-white/10 text-white border-white/10 hover:border-white/20 hover:bg-white/15'
                    }`}
                  >
                    <Eraser className="w-3 h-3" />
                    <span>Eraser</span>
                  </button>
                  <button
                    disabled={drawingPaths.length === 0}
                    onClick={undoLastStroke}
                    className={`p-1 border rounded-lg transition-all cursor-pointer ${
                      drawingPaths.length === 0 
                        ? 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed' 
                        : 'bg-white/10 text-white border-white/10 hover:border-white/20 hover:bg-white/15'
                    }`}
                    title="Undo stroke"
                  >
                    <Undo className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Color Pre-selection Grid */}
              {!eraserMode && (
                <div>
                  <span className="block text-[10px] font-semibold text-white/60 mb-1.5 uppercase tracking-wide">Brush Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setBrushColor(color)}
                        className={`w-6 h-6 rounded-full cursor-pointer transition-transform relative ${
                          brushColor === color ? 'scale-110 ring-2 ring-white ring-offset-1 ring-offset-purple-900' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {brushColor === color && (
                          <Check className="w-3 h-3 text-white absolute inset-0 m-auto" strokeWidth={3} />
                        )}
                      </button>
                    ))}
                    {/* Dynamic color picker trigger */}
                    <label 
                      className={`w-6 h-6 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 cursor-pointer flex items-center justify-center relative transition-transform hover:scale-105 ${
                        !PRESET_COLORS.includes(brushColor) ? 'scale-110 ring-2 ring-white ring-offset-1 ring-offset-purple-900' : ''
                      }`} 
                      title="Custom brush color picker"
                      style={!PRESET_COLORS.includes(brushColor) ? { backgroundColor: brushColor } : undefined}
                    >
                      <Sliders className={`w-3.5 h-3.5 ${!PRESET_COLORS.includes(brushColor) ? 'text-white' : 'text-white/85'}`} />
                      <input
                        type="color"
                        value={brushColor}
                        onChange={(e) => setBrushColor(e.target.value)}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* Slider for brush size */}
              <div>
                <div className="flex justify-between items-center text-[10px] text-white/60 font-semibold uppercase mb-1.5">
                  <span>{eraserMode ? 'Eraser Diameter' : 'Brush Thickness'}</span>
                  <span className="font-mono text-white">{brushWidth}px</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="40"
                  value={brushWidth}
                  onChange={(e) => setBrushWidth(parseInt(e.target.value))}
                  className="w-full accent-white h-1.5 bg-white/15 rounded-lg cursor-pointer"
                />
              </div>

              <div className="p-3 bg-white/5 border border-white/10 text-[10px] rounded-xl text-white/80 leading-normal">
                ✍️ <strong>How to Paint:</strong> Hold click or drag your finger directly over the transparent checkerboard canvas box to write, draw accents, or doodle your stickers.
              </div>
            </div>
          )}

          {/* TAB CONTENT: ADD STYLISH TEXTS */}
          {activeTab === 'text' && (
            <div className="space-y-4 font-primary">
              <span className="block text-xs font-semibold text-white/70 uppercase tracking-wide">
                Create Type & Borders
              </span>
              
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Type sticker text... (e.g., LOL!)"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  className="w-full p-2.5 text-sm outline-none border border-white/10 bg-white/10 focus:bg-white/15 focus:border-white/30 text-white rounded-xl placeholder-white/40"
                />

                {/* Font selector */}
                <div>
                  <span className="block text-[10px] font-semibold text-white/60 mb-1.5 uppercase tracking-wide">Choose Lettering Font</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {FONTS.map(font => (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setTextFont(font.family)}
                        className={`py-1.5 px-2.5 text-left rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          textFont === font.family 
                            ? 'border-white bg-white/25 text-white' 
                            : 'border-white/10 text-white/70 hover:border-white/20 hover:bg-white/5 bg-transparent'
                        }`}
                        style={{ fontFamily: font.family }}
                      >
                        {font.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text design parameters */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-[10px] font-semibold text-white/60 mb-1 uppercase tracking-wide">Text Fill Color</span>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-full h-8 cursor-pointer rounded-lg border border-white/10 bg-white/10"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-white/60 mb-1 uppercase tracking-wide">Outline Stroke</span>
                    <input
                      type="color"
                      value={textStrokeColor}
                      onChange={(e) => setTextStrokeColor(e.target.value)}
                      className="w-full h-8 cursor-pointer rounded-lg border border-white/10 bg-white/10"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[10px] text-white/60 font-semibold uppercase mb-1">
                    <span>Outline Stroke Width</span>
                    <span className="font-mono text-white">{textStrokeWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={textStrokeWidth}
                    onChange={(e) => setTextStrokeWidth(parseInt(e.target.value))}
                    className="w-full h-1 bg-white/15 accent-white rounded-lg cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddTextLayer}
                  disabled={!textInput.trim()}
                  className={`w-full py-2.5 text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    !textInput.trim() 
                      ? 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed' 
                      : 'bg-white text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  <Type className="w-3.5 h-3.5 text-purple-500" />
                  <span>Insert Text Layer</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB CONTENT: CLIPARTS & DECOS */}
          {activeTab === 'clipart' && (
            <div className="space-y-4">
              {/* Category folders */}
              {CATEGORIES.map(category => (
                <div key={category.id}>
                  <span className="block text-[11px] font-semibold text-white/70 mb-2 uppercase tracking-wide">
                    {category.name}
                  </span>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {CLIPARTS.filter(c => c.category === category.id).map(clipart => (
                      <button
                        key={clipart.id}
                        type="button"
                        onClick={() => handleAddClipartLayer(clipart)}
                        className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl p-2.5 flex items-center justify-center transition-all cursor-pointer relative group h-14"
                        title={clipart.name}
                      >
                        <div 
                          className="w-full h-full flex items-center justify-center group-hover:scale-105 transition-transform text-white fillColor"
                          dangerouslySetInnerHTML={{ __html: clipart.svgString.replace(/stroke="[^"]*"/g, 'stroke="currentColor"').replace(/fill="[^"]*"/g, 'fill="currentColor"') }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Standard Emojis list as quick graphics */}
              <div>
                <span className="block text-[11px] font-semibold text-white/70 mb-2 uppercase tracking-wide">
                  Quick Emoji Graphics
                </span>
                <div className="grid grid-cols-6 gap-1.5">
                  {PRESET_EMOJIS.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => handleAddEmojiLayer(emoji)}
                      type="button"
                      className="text-xl p-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl transition-all cursor-pointer text-center"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ACTIVE SELECTED LAYER CONTROLLER MODIFERS SLIDER */}
          {selectedLayer && (
            <div className="mt-6 border-t border-white/10 pt-5 space-y-4 p-3 bg-white/5 border border-white/10 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-white flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Adjust Selected Layer</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedLayerId(null)}
                  className="text-[10px] text-white/60 hover:text-white font-medium cursor-pointer"
                >
                  Unselect
                </button>
              </div>

              {/* Scale modification slider */}
              <div>
                <div className="flex justify-between text-[10px] text-white/60 font-semibold">
                  <span>Layer Size</span>
                  <span className="font-mono text-white">{selectedLayer.width}px</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="450"
                  value={selectedLayer.width}
                  onChange={(e) => handleScaleChange(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/15 accent-white rounded-lg cursor-pointer"
                />
              </div>

              {/* Rotation Slider */}
              <div>
                <div className="flex justify-between text-[10px] text-white/60 font-semibold">
                  <span>Layer Rotation</span>
                  <span className="font-mono text-white">{selectedLayer.rotation}°</span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={selectedLayer.rotation}
                  onChange={(e) => handleRotationChange(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/15 accent-white rounded-lg cursor-pointer"
                />
              </div>

              {/* Opacity Slider */}
              <div>
                <div className="flex justify-between text-[10px] text-white/60 font-semibold">
                  <span>Layer Opacity</span>
                  <span className="font-mono text-white">{Math.round((selectedLayer.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={selectedLayer.opacity ?? 1}
                  onChange={(e) => handleOpacityChange(parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/15 accent-white rounded-lg cursor-pointer"
                />
              </div>

              {/* Center button offsets */}
              <div className="flex items-center gap-1 pb-1">
                <button
                  onClick={() => {
                    setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, x: 256 } : l));
                  }}
                  className="text-[9px] flex-1 bg-white/10 border border-white/10 hover:border-white/20 hover:bg-white/15 text-white py-1 px-1.5 rounded text-center cursor-pointer font-semibold"
                >
                  Center Horiz.
                </button>
                <button
                  onClick={() => {
                    setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, y: 256 } : l));
                  }}
                  className="text-[9px] flex-1 bg-white/10 border border-white/10 hover:border-white/20 hover:bg-white/15 text-white py-1 px-1.5 rounded text-center cursor-pointer font-semibold"
                >
                  Center Vert.
                </button>
              </div>

              {/* Text layer specific parameters overlay updater */}
              {selectedLayer.type === 'text' && (
                <div className="space-y-3.5 border-t border-white/10 pt-3.5 mt-2">
                  <div>
                    <span className="block text-[10px] text-white/60 font-semibold mb-1 uppercase tracking-wide">Edit Text Overlay Content</span>
                    <input
                      type="text"
                      value={selectedLayer.text || ''}
                      onChange={(e) => {
                        const txt = e.target.value;
                        setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, text: txt } : l));
                      }}
                      className="w-full p-2 text-xs border border-white/10 bg-white/10 text-white rounded-xl outline-none focus:border-white/30"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="block text-[10px] text-white/60 font-semibold mb-1 uppercase tracking-wide">Text Fill</span>
                      <input
                        type="color"
                        value={selectedLayer.color || '#FFFFFF'}
                        onChange={(e) => {
                          const col = e.target.value;
                          setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, color: col } : l));
                        }}
                        className="w-full h-8 cursor-pointer rounded-lg border border-white/10 bg-white/10"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-white/60 font-semibold mb-1 uppercase tracking-wide">Outline Stroke</span>
                      <input
                        type="color"
                        value={selectedLayer.strokeColor || '#1F2937'}
                        onChange={(e) => {
                          const col = e.target.value;
                          setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, strokeColor: col } : l));
                        }}
                        className="w-full h-8 cursor-pointer rounded-lg border border-white/10 bg-white/10"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-[10px] text-white/60 font-semibold uppercase mb-1">
                      <span>Stroke Thickness</span>
                      <span className="font-mono text-white">{(selectedLayer.strokeWidth !== undefined) ? selectedLayer.strokeWidth : 4}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={(selectedLayer.strokeWidth !== undefined) ? selectedLayer.strokeWidth : 4}
                      onChange={(e) => {
                        const width = parseInt(e.target.value);
                        setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, strokeWidth: width } : l));
                      }}
                      className="w-full h-1 bg-white/15 accent-white rounded-lg cursor-pointer"
                    />
                  </div>

                  <div>
                    <span className="block text-[10px] text-white/60 font-semibold mb-1.5 uppercase tracking-wide">Change Lettering Font</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FONTS.map(font => (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => {
                            setLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, fontFamily: font.family } : l));
                          }}
                          className={`py-1 px-1.5 text-left rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                            selectedLayer.fontFamily === font.family 
                              ? 'border-white bg-white/25 text-white' 
                              : 'border-white/10 text-white/70 hover:border-white/20 hover:bg-white/5 bg-transparent'
                          }`}
                          style={{ fontFamily: font.family }}
                        >
                          {font.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Global canvas settings drawer */}
        <div className="border-t border-white/10 pt-4 mt-6">
          <span className="block text-xs font-semibold text-white/70 uppercase tracking-wide mb-3">
            Global Sticker Outline Style
          </span>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[10px] text-white/60 font-semibold mb-1">
                <span>Sticker White Border Thickness</span>
                <span className="font-mono text-white">{outlineWidth}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="32"
                value={outlineWidth}
                onChange={(e) => setOutlineWidth(parseInt(e.target.value))}
                className="w-full h-1 bg-white/15 accent-white rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Center: Intersecting Live Canvas (Col Span: 7) */}
      <div className="col-span-1 lg:col-span-7 space-y-6">
        
        {/* Canvas Workspace Wrapping Box */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-xl flex flex-col items-center justify-center relative min-h-[500px]">
          
          {/* Header toolbar */}
          <div className="w-full flex justify-between items-center mb-4 text-xs font-semibold">
            <span className="text-white/90 font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Sticker Design Canvas (512x512)</span>
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={clearCanvas}
                className="flex items-center gap-1 text-[11px] bg-white/10 hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 text-white hover:text-red-200 py-1 px-2.5 rounded-xl cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Canvas</span>
              </button>
            </div>
          </div>

          {/* Actual Workshop Canvas wrapper */}
          <div 
            ref={workspaceRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative w-full max-w-[430px] aspect-square rounded-2xl overflow-hidden border border-white/20 shadow-inner touch-none select-none ${
              activeTab === 'paint' ? 'cursor-crosshair' : 'cursor-default'
            }`}
            style={{
              backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.15) 1.5px, transparent 1.5px), radial-gradient(rgba(255, 255, 255, 0.15) 1.5px, rgba(0, 0, 0, 0.25) 1.5px)`,
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 8px 8px'
            }}
          >
            {/* The Live Sticker Component simulating sticker look using CSS Filter Outline Outline */}
            <div 
              className="absolute inset-0 w-full h-full transition-all"
              style={getLiveOutlineStyle()}
            >
              
              {/* Image base layer element container */}
              {layers.map((layer) => {
                if (layer.type !== 'image' && layer.type !== 'clipart') return null;
                const layerStyle: React.CSSProperties = {
                  position: 'absolute',
                  left: `${(layer.x / 512) * 100}%`,
                  top: `${(layer.y / 512) * 100}%`,
                  width: `${(layer.width / 512) * 100}%`,
                  height: `${(layer.height / 512) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                  opacity: layer.opacity ?? 1,
                  zIndex: 20
                };
                return (
                  <div
                    key={layer.id}
                    className={`absolute user-select-none ${selectedLayerId === layer.id ? 'ring-2 ring-white ring-offset-2 ring-offset-purple-900 ring-dashed rounded-lg scale-100 z-50' : ''}`}
                    style={layerStyle}
                  >
                    {layer.src && (
                      <img 
                        src={layer.src} 
                        alt="Sticker Layer" 
                        className="w-full h-full object-contain pointer-events-none"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                );
              })}

              {/* Styled text fields overlays */}
              {layers.map((layer) => {
                if (layer.type !== 'text') return null;
                const textStyle: React.CSSProperties = {
                  position: 'absolute',
                  left: `${(layer.x / 512) * 100}%`,
                  top: `${(layer.y / 512) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                  fontSize: `${(layer.height / 512) * 440}%`,
                  fontFamily: layer.fontFamily,
                  color: layer.color,
                  textShadow: layer.strokeColor && layer.strokeWidth 
                    ? `-${layer.strokeWidth}px -${layer.strokeWidth}px 0 ${layer.strokeColor}, 
                       ${layer.strokeWidth}px -${layer.strokeWidth}px 0 ${layer.strokeColor}, 
                       -${layer.strokeWidth}px ${layer.strokeWidth}px 0 ${layer.strokeColor}, 
                       ${layer.strokeWidth}px ${layer.strokeWidth}px 0 ${layer.strokeColor},
                       0px ${layer.strokeWidth}px 0 ${layer.strokeColor},
                       0px -${layer.strokeWidth}px 0 ${layer.strokeColor},
                       ${layer.strokeWidth}px 0px 0 ${layer.strokeColor},
                       -${layer.strokeWidth}px 0px 0 ${layer.strokeColor}`
                    : 'none',
                  opacity: layer.opacity ?? 1,
                  whiteSpace: 'nowrap',
                  fontWeight: 'bold',
                  zIndex: 30,
                  userSelect: 'none'
                };
                return (
                  <div
                    key={layer.id}
                    className={`absolute user-select-none leading-none px-2 py-1 ${selectedLayerId === layer.id ? 'ring-2 ring-white ring-offset-2 ring-offset-purple-900 ring-dashed rounded-md scale-100 z-50' : ''}`}
                    style={textStyle}
                  >
                    {layer.text}
                  </div>
                );
              })}

              {/* Styled preset Emoji Layers */}
              {layers.map((layer) => {
                if (layer.type !== 'emoji') return null;
                const emojiStyle: React.CSSProperties = {
                  position: 'absolute',
                  left: `${(layer.x / 512) * 100}%`,
                  top: `${(layer.y / 512) * 100}%`,
                  width: `${(layer.width / 512) * 100}%`,
                  height: `${(layer.height / 512) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                  fontSize: `${(layer.width / 512) * 550}%`,
                  opacity: layer.opacity ?? 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 25,
                  userSelect: 'none'
                };
                return (
                  <div
                    key={layer.id}
                    className={`absolute leading-none ${selectedLayerId === layer.id ? 'ring-2 ring-white ring-offset-2 ring-offset-purple-900 ring-dashed rounded-full scale-100 z-50' : ''}`}
                    style={emojiStyle}
                  >
                    {layer.emoji}
                  </div>
                );
              })}

              {/* Vector Paint Brush drawing paths overlay */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                {drawingPaths.map((path) => {
                  if (path.points.length < 2) return null;
                  const ptsStr = path.points.map(p => `${(p.x / 512) * 100},${(p.y / 512) * 100}`).join(' ');
                  return (
                    <polyline
                      key={path.id}
                      points={ptsStr}
                      fill="none"
                      stroke={path.color}
                      strokeWidth={`${(path.width / 512) * 100}%`}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })}
                {/* Active temporary brushing path */}
                {currentPath && currentPath.length >= 2 && (
                  <polyline
                    points={currentPath.map(p => `${(p.x / 512) * 100},${(p.y / 512) * 100}`).join(' ')}
                    fill="none"
                    stroke={eraserMode ? 'rgba(239, 68, 68, 0.4)' : brushColor}
                    strokeWidth={`${(brushWidth / 512) * 100}%`}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </div>
            
            {/* Quick Helper label when canvas empty */}
            {layers.length === 0 && drawingPaths.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white/50 select-none pointer-events-none">
                <Scissors className="w-10 h-10 mb-2.5 text-white/40 stroke-[1.5]" />
                <span className="font-bold text-xs text-white mb-1">Canvas is ready to cut!</span>
                <p className="text-[10px] max-w-xs text-white/60">Generate a subject with AI on the form below or import a photo layer to outline beautiful stickers.</p>
              </div>
            )}
          </div>

          {/* Core download controls banner */}
          <div className="w-full grid grid-cols-2 gap-3 mt-5">
            <button
              onClick={() => handleDownloadFile('webp')}
              disabled={layers.length === 0 && drawingPaths.length === 0}
              className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                layers.length === 0 && drawingPaths.length === 0
                  ? 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed'
                  : 'bg-white text-purple-600 rounded-xl shadow-lg hover:bg-purple-50 active:scale-[0.98]'
              }`}
            >
              <Download className="w-4 h-4 text-purple-500" />
              <span>Download WebP (Native)</span>
            </button>
            <button
              onClick={() => handleDownloadFile('png')}
              disabled={layers.length === 0 && drawingPaths.length === 0}
              className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                layers.length === 0 && drawingPaths.length === 0
                  ? 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed'
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20 active:scale-[0.98]'
              }`}
            >
              <Maximize className="w-4 h-4 text-white/80" />
              <span>Download PNG (Lossless)</span>
            </button>
          </div>
        </div>

        {/* 3. Export to Pack Organiser Block */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl space-y-4 text-white">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-300" />
            <h4 className="text-sm font-semibold text-white">Save to Pack Organizer</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Enter Sticker Label */}
            <div>
              <label className="block text-[10px] font-semibold text-white/70 uppercase tracking-wide mb-1.5">
                Sticker Label/Name
              </label>
              <input
                type="text"
                placeholder="Give it a name"
                value={stickerName}
                onChange={(e) => setStickerName(e.target.value)}
                className="w-full text-xs p-2.5 border border-white/15 bg-white/10 rounded-xl outline-none focus:border-white/40 text-white"
              />
            </div>

            {/* Select Destination Pack */}
            <div>
              <label className="block text-[10px] font-semibold text-white/70 uppercase tracking-wide mb-1.5 flex justify-between">
                <span>Select Sticker Pack</span>
                <button 
                  type="button"
                  onClick={() => setShowPackCreationModal(true)}
                  className="text-[10px] text-amber-300 font-bold lowercase hover:underline cursor-pointer"
                >
                  + create pack
                </button>
              </label>
              
              <select
                value={selectedPackId}
                onChange={(e) => setSelectedPackId(e.target.value)}
                className="w-full text-xs p-2.5 bg-purple-900/40 border border-white/15 rounded-xl outline-none text-white [&>option]:bg-purple-950"
              >
                {packs.length === 0 ? (
                  <option value="">No packs created yet...</option>
                ) : (
                  packs.map(pack => (
                    <option key={pack.id} value={pack.id}>
                      {pack.name} (by {pack.author})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Success messages */}
          {saveSuccess && (
            <div className="p-3 bg-emerald-600/20 border border-emerald-500/30 rounded-xl text-emerald-200 font-medium text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-emerald-300 animate-bounce" />
              <span>Sticker saved successfully to pack! Scroll down to the pack hub to preview!</span>
            </div>
          )}

          {/* Submit Trigger Save to DB */}
          <button
            type="button"
            onClick={handleSaveToPack}
            disabled={isSaving || (layers.length === 0 && drawingPaths.length === 0)}
            className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
              isSaving || (layers.length === 0 && drawingPaths.length === 0)
                ? 'bg-white/5 text-white/30 border-white/5 cursor-not-allowed'
                : 'bg-white text-purple-600 hover:bg-purple-50 hover:shadow-xl'
            }`}
          >
            {isSaving ? 'Compiling high-res pixels...' : 'Add Sticker to Pack Gallery'}
          </button>
        </div>
      </div>

      {/* MODAL: PACK CREATION DRAWER */}
      {showPackCreationModal && (
        <div className="fixed inset-0 bg-[#1e152a]/70 backdrop-blur-md flex items-center justify-center z-[9999] p-4">
          <div className="bg-[#2e1d4b] rounded-2xl max-w-sm w-full border border-white/20 p-5 shadow-2xl animate-fadeIn text-white">
            <h4 className="font-bold text-sm mb-1.5 flex items-center gap-1.5 text-white">
              <Layers className="w-5 h-5 text-amber-300" />
              <span>Create New Sticker Pack</span>
            </h4>
            <p className="text-[11px] text-white/60 mb-4">Organize stickers into beautiful cohesive collections.</p>
            
            <form onSubmit={handleCreatePackSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-white/60 uppercase mb-1">Pack Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Cat Memes Pack"
                  value={newPackName}
                  onChange={(e) => setNewPackName(e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/10 bg-white/10 rounded-xl outline-none text-white focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-white/60 uppercase mb-1">Creatorship Author</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., StickerMaster"
                  value={newPackAuthor}
                  onChange={(e) => setNewPackAuthor(e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/10 bg-white/10 rounded-xl outline-none text-white focus:border-white/30"
                />
              </div>

              <div className="flex gap-2 text-xs font-bold pt-1">
                <button
                  type="button"
                  onClick={() => setShowPackCreationModal(false)}
                  className="flex-1 py-2 rounded-xl border border-white/15 hover:bg-white/10 text-white/80 cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-white text-purple-600 hover:bg-purple-50 rounded-xl cursor-pointer text-center"
                >
                  Create Pack
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
