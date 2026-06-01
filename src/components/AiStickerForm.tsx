/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Loader2, Play, AlertCircle, RefreshCw } from 'lucide-react';

interface AiStickerFormProps {
  onImageGenerated: (base64Data: string) => void;
}

interface StylePreset {
  id: string;
  name: string;
  description: string;
  previewColor: string;
  promptAddon: string;
}

const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'kawaii',
    name: 'Kawaii Chibi',
    description: 'Adorable, glossy 3D characters, vibrant pastels',
    previewColor: 'bg-gradient-to-br from-pink-400 to-rose-300',
    promptAddon: 'kawaii chibi'
  },
  {
    id: 'clay',
    name: '3D Claymation',
    description: 'Adorable plasticine figures, studio lighting',
    previewColor: 'bg-gradient-to-br from-amber-400 to-orange-400',
    promptAddon: 'claymation'
  },
  {
    id: 'retro',
    name: 'Retro Rubberhose',
    description: '1930s cartoon band, bold ink details',
    previewColor: 'bg-gradient-to-br from-yellow-400 to-amber-600',
    promptAddon: 'vintage rubberhose'
  },
  {
    id: 'comic',
    name: 'Pop Comic Art',
    description: 'Retro comics, halftone texture, speech motifs',
    previewColor: 'bg-gradient-to-br from-red-500 to-yellow-500',
    promptAddon: 'comic book'
  },
  {
    id: 'pixel',
    name: '16-Bit Pixel',
    description: 'Beautiful isometric retro game graphics',
    previewColor: 'bg-gradient-to-br from-indigo-500 to-purple-500',
    promptAddon: 'pixel art'
  },
  {
    id: 'neon-cyber',
    name: 'Neon Cyber',
    description: 'Sci-fi cyberpunk grids, synth glow',
    previewColor: 'bg-gradient-to-br from-cyan-500 to-blue-600',
    promptAddon: 'cyberpunk neon'
  },
];

const SUGGESTED_PROMPTS = [
  "A majestic fluffy orange cat wearing retro sunglasses",
  "A joyful happy avocado lifting miniature dumbbells",
  "A cybernetic frog riding a tiny purple hoverboard",
  "A sleeping Shiba Inu curled inside a giant coffee mug",
  "A beautiful magical baby dragon holding a chocolate cookie"
];

export default function AiStickerForm({ onImageGenerated }: AiStickerFormProps) {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('kawaii');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  // Cycle through engaging loader text step messages to preserve engagement
  const loaderSteps = [
    "Contacting Gemini Image Engines...",
    "Stylizing sticker outlines...",
    "Rendering transparent composite layer...",
    "Polishing vector contours..."
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setLoadingStep(0);

    const stepInterval = setInterval(() => {
      setLoadingStep(prev => (prev + 1) % loaderSteps.length);
    }, 3000);

    try {
      const response = await fetch('/api/generate-sticker', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          stylePreset: selectedStyle,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate sticker.');
      }

      onImageGenerated(data.imageData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while calling the sticker synthesis API.');
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  const handleApplySuggestion = (text: string) => {
    setPrompt(text);
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-5 shadow-xl text-white">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
        <h3 className="text-base font-semibold text-white">AI Sticker Generator</h3>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        {/* Prompt Input */}
        <div>
          <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider">
            What should your sticker look like?
          </label>
          <div className="relative">
            <textarea
              className="w-full h-24 p-3 pr-8 text-sm outline-none border border-white/20 bg-white/10 focus:bg-white/15 focus:border-white/40 rounded-xl transition-all resize-none placeholder-white/40 text-white"
              placeholder="e.g., A cute happy marshmallow sleeping on a sweet cotton candy cloud..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={loading}
            />
            {prompt && !loading && (
              <button
                type="button"
                className="absolute right-3 top-3 text-[10px] text-white/60 hover:text-white font-medium cursor-pointer"
                onClick={() => setPrompt('')}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Style selection */}
        <div>
          <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wider">
            Choose Sticker Art Style
          </label>
          <div className="grid grid-cols-2 gap-2">
            {STYLE_PRESETS.map((style) => (
              <button
                key={style.id}
                type="button"
                className={`flex items-start gap-2 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                  selectedStyle === style.id
                    ? 'border-white bg-white/25 shadow-md'
                    : 'border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10'
                }`}
                onClick={() => setSelectedStyle(style.id)}
                disabled={loading}
              >
                <div className={`w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 ${style.previewColor}`} />
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-white truncate">{style.name}</h4>
                  <p className="text-[10px] text-white/60 leading-tight truncate">{style.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Suggestion Prompts */}
        {!prompt && (
          <div className="space-y-2">
            <span className="block text-[10px] font-semibold text-white/60 uppercase tracking-wider">
              Popular Ideas
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((text, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplySuggestion(text)}
                  className="text-[11px] bg-white/10 text-white hover:bg-white/20 px-2.5 py-1 rounded-full text-left transition-colors cursor-pointer border border-white/5 hover:border-white/20"
                >
                  {text.length > 36 ? text.substring(0, 36) + '...' : text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error drawer */}
        {error && (
          <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-200 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
            <div className="text-[11px] leading-relaxed">
              <strong>Generation Failed: </strong>
              {error}
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
            loading || !prompt.trim()
              ? 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
              : 'bg-white text-purple-600 rounded-xl shadow-lg hover:bg-purple-50 active:scale-[0.98]'
          }`}
          disabled={loading || !prompt.trim()}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
              <div className="text-left">
                <span className="font-bold block text-[11px] text-purple-700 leading-none">Synthesizing...</span>
                <span className="text-[9px] text-purple-600 mt-1 block leading-none">{loaderSteps[loadingStep]}</span>
              </div>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              <span>Generate AI Sticker Subject</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
