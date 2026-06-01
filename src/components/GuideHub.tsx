/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Smartphone, Laptop, Sparkles, AlertCircle, HelpCircle, ArrowRight } from 'lucide-react';

export default function GuideHub() {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 shadow-xl text-white">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 bg-white/20 text-white rounded-lg border border-white/20">
          <HelpCircle className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-white">
          How to Add to WhatsApp
        </h3>
      </div>

      <p className="text-sm text-white/80 mb-6 leading-relaxed">
        Because WhatsApp requires specialized, native apps to install custom sticker packs in 1 click directly, we've designed our export system to work seamlessly with the most popular modern methods on both mobile and desktop.
      </p>

      <div className="space-y-6">
        {/* Method 1: Desktop */}
        <div className="relative pl-8 border-l-2 border-white/20 pb-2">
          <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-white/25 text-white flex items-center justify-center font-bold text-xs ring-4 ring-white/10 border border-white/20">
            1
          </div>
          <div className="flex items-center gap-2 mb-1.5 label-primary">
            <Laptop className="w-4 h-4 text-amber-300" />
            <h4 className="font-semibold text-sm text-white">WhatsApp Web (Fastest & Easiest)</h4>
          </div>
          <ul className="text-xs text-white/70 space-y-1 ml-1 leading-relaxed list-disc list-inside">
            <li>Download your sticker as a <strong className="text-white">WebP</strong> file (recommended).</li>
            <li>Open <strong className="text-white">WhatsApp Web</strong> in your browser.</li>
            <li>Drag and drop the downloaded file directly into any chat message input box.</li>
            <li>WhatsApp will automatically ask if you want to send it as an official Sticker!</li>
            <li>Once sent, tap the sticker on your phone and select <strong className="text-amber-200">Add to Favorites</strong>.</li>
          </ul>
        </div>

        {/* Method 2: Mobile File Share */}
        <div className="relative pl-8 border-l-2 border-white/20 pb-2">
          <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-white/25 text-white flex items-center justify-center font-bold text-xs ring-4 ring-white/10 border border-white/20">
            2
          </div>
          <div className="flex items-center gap-2 mb-1.5 label-primary">
            <Smartphone className="w-4 h-4 text-amber-300" />
            <h4 className="font-semibold text-sm text-white">Mobile Self-Send (iOS & Android)</h4>
          </div>
          <ul className="text-xs text-white/70 space-y-1 ml-1 leading-relaxed list-disc list-inside">
            <li>Save the sticker as <strong className="text-white">PNG</strong> or <strong className="text-white">WebP</strong> to your phone gallery.</li>
            <li>Open WhatsApp on desktop or send the image to your own chat number (e.g. "Message Yourself").</li>
            <li>Attach the file as a Document or Image.</li>
            <li>On mobile, you can use photo-to-sticker shortcuts:</li>
            <ul className="pl-6 list-circle">
              <li><strong className="text-white">iOS 16+</strong>: Long-press the sticker subject in your Camera Roll, tap Copy, and Paste it directly into a WhatsApp chat!</li>
              <li><strong className="text-white">Android</strong>: Tap the sticker keyboard emoji button, swipe to Stickers, and import from device!</li>
            </ul>
          </ul>
        </div>

        {/* Method 3: Mobile Apps */}
        <div className="relative pl-8">
          <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-white/25 text-white flex items-center justify-center font-bold text-xs ring-4 ring-white/10 border border-white/20">
            3
          </div>
          <div className="flex items-center gap-2 mb-1.5 label-primary">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h4 className="font-semibold text-sm text-white">Using WhatsApp Sticker Apps</h4>
          </div>
          <ul className="text-xs text-white/70 space-y-1 ml-1 leading-relaxed list-disc list-inside">
            <li>Download all stickers of your custom pack from our <strong className="text-white">Sticker Packs Hub</strong>.</li>
            <li>Open a free organizer app like <strong className="text-white">Sticker.ly</strong> or <strong className="text-white">Personal Stickers for WhatsApp</strong> on your phone.</li>
            <li>Import your downloaded stickers, and tap <strong className="text-amber-200">Add to WhatsApp</strong> inside the app.</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 p-3.5 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-white/50 mt-0.5 shrink-0" />
        <span className="text-[11px] text-white/70 leading-normal">
          <strong>Tip:</strong> WhatsApp stickers MUST be exactly <strong className="text-white">512x512 pixels</strong> with transparent backgrounds. Both our WebP and PNG formats are fully pre-scaled and optimized for transparent display.
        </span>
      </div>
    </div>
  );
}
