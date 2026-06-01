/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ClipartItem {
  id: string;
  name: string;
  emojiFallback: string;
  category: 'glasses' | 'hats' | 'decorations' | 'comic';
  svgString: string;
}

export const CLIPARTS: ClipartItem[] = [
  // HATS
  {
    id: 'hat_crown',
    name: 'Royal Crown',
    emojiFallback: '👑',
    category: 'hats',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <path d="M10 80 L90 80 L80 40 L65 65 L50 30 L35 65 L20 40 Z" fill="#FBBF24" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="10" cy="80" r="3" fill="#EF4444"/>
      <circle cx="90" cy="80" r="3" fill="#EF4444"/>
      <circle cx="20" cy="40" r="4" fill="#3B82F6"/>
      <circle cx="50" cy="30" r="5" fill="#EF4444"/>
      <circle cx="80" cy="40" r="4" fill="#10B981"/>
      <rect x="25" y="70" width="50" height="5" fill="#D97706" rx="2" />
    </svg>`
  },
  {
    id: 'hat_cowboy',
    name: 'Cowboy Hat',
    emojiFallback: '🤠',
    category: 'hats',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" width="120" height="80">
      <ellipse cx="60" cy="55" rx="55" ry="15" fill="#CB8A58" stroke="#78350F" stroke-width="3"/>
      <path d="M30 50 C30 20, 90 20, 90 50 C80 45, 40 45, 30 50 Z" fill="#92400E" stroke="#5E2300" stroke-width="3"/>
      <path d="M32 45 C45 42, 75 42, 88 45" fill="none" stroke="#FBBF24" stroke-width="4"/>
    </svg>`
  },
  {
    id: 'hat_party',
    name: 'Party Hat',
    emojiFallback: '🥳',
    category: 'hats',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" width="80" height="100">
      <polygon points="40,10 10,90 70,90" fill="#EC4899" stroke="#DB2777" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="40" cy="10" r="8" fill="#FBBF24"/>
      <path d="M15 80 L35 70 M25 55 L45 45 M35 30 L55 20 M20 90 L60 90" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'hat_top',
    name: 'Gentleman Top Hat',
    emojiFallback: '🎩',
    category: 'hats',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <path d="M10 80 L90 80 L80 80 L80 20 L20 20 L20 80 Z" fill="#1F2937" stroke="#111827" stroke-width="3" stroke-linejoin="round"/>
      <rect x="20" y="70" width="60" height="8" fill="#EF4444" />
      <ellipse cx="50" cy="80" rx="45" ry="6" fill="#1F2937" stroke="#111827" stroke-width="3"/>
    </svg>`
  },
  {
    id: 'hat_pink_bow',
    name: 'Pink Ribbon Bow',
    emojiFallback: '🎀',
    category: 'hats',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" width="100" height="80">
      <ellipse cx="25" cy="40" rx="20" ry="25" fill="#F472B6" stroke="#DB2777" stroke-width="3"/>
      <ellipse cx="75" cy="40" rx="20" ry="25" fill="#F472B6" stroke="#DB2777" stroke-width="3"/>
      <polygon points="53,40 85,75 60,75" fill="#EC4899" stroke="#DB2777" stroke-width="3"/>
      <polygon points="47,40 15,75 40,75" fill="#EC4899" stroke="#DB2777" stroke-width="3"/>
      <circle cx="50" cy="40" r="12" fill="#F31282" stroke="#B80C5D" stroke-width="3"/>
    </svg>`
  },

  // GLASSES
  {
    id: 'glasses_thug',
    name: 'Deal With It Shades',
    emojiFallback: '😎',
    category: 'glasses',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40" width="120" height="40">
      <rect x="5" y="10" width="110" height="5" fill="#111827"/>
      <polygon points="10,15 50,15 45,35 15,35" fill="#111827"/>
      <polygon points="70,15 110,15 105,35 75,35" fill="#111827"/>
      <rect x="15" y="20" width="8" height="5" fill="#FFFFFF"/>
      <rect x="23" y="25" width="8" height="5" fill="#FFFFFF"/>
      <rect x="75" y="20" width="8" height="5" fill="#FFFFFF"/>
      <rect x="83" y="25" width="8" height="5" fill="#FFFFFF"/>
    </svg>`
  },
  {
    id: 'glasses_heart',
    name: 'Love Heart Glasses',
    emojiFallback: '😍',
    category: 'glasses',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 50" width="120" height="50">
      <path d="M30 10 C15 10, 10 25, 30 45 C50 25, 45 10, 30 10 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="4"/>
      <path d="M90 10 C75 10, 70 25, 90 45 C110 25, 105 10, 90 10 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="4"/>
      <rect x="50" y="18" width="20" height="6" fill="#B91C1C" />
      <path d="M22 18 Q28 15, 35 20" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <path d="M82 18 Q88 15, 95 20" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'glasses_retro',
    name: 'Cool Retro Circulars',
    emojiFallback: '👓',
    category: 'glasses',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 52" width="120" height="52">
      <circle cx="30" cy="26" r="22" fill="#EC4899" fill-opacity="0.5" stroke="#F59E0B" stroke-width="4"/>
      <circle cx="90" cy="26" r="22" fill="#EC4899" fill-opacity="0.5" stroke="#F59E0B" stroke-width="4"/>
      <path d="M52 26 C60 20, 60 20, 68 26" fill="none" stroke="#F59E0B" stroke-width="4"/>
      <ellipse cx="22" cy="18" rx="8" ry="3" fill="#FFFFFF" transform="rotate(-30 22 18)"/>
      <ellipse cx="82" cy="18" rx="8" ry="3" fill="#FFFFFF" transform="rotate(-30 82 18)"/>
    </svg>`
  },

  // DECORATIONS
  {
    id: 'dec_mustache',
    name: 'Gentleman Mustache',
    emojiFallback: '👨',
    category: 'decorations',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" width="100" height="40">
      <path d="M10 20 C25 5, 45 15, 50 25 C55 15, 75 5, 90 20 C100 35, 75 35, 52 28 C50 28, 48 28, 48 28 C25 35, 0 35, 10 20 Z" fill="#1F2937" stroke="#030712" stroke-width="2"/>
    </svg>`
  },
  {
    id: 'dec_sparkles',
    name: 'Golden Glow Sparkles',
    emojiFallback: '✨',
    category: 'decorations',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
      <path d="M40 10 Q40 40, 70 40 Q40 40, 40 70 Q40 40, 10 40 Q40 40, 40 10 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2"/>
      <path d="M60 20 Q60 30, 70 30 Q60 30, 60 40 Q60 30, 50 30 Q60 30, 60 20 Z" fill="#FBBF24" stroke="#D97706" stroke-width="1.5"/>
    </svg>`
  },
  {
    id: 'dec_emoji_cats',
    name: 'Neko Pink Blushes',
    emojiFallback: '😺',
    category: 'decorations',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" width="100" height="40">
      <ellipse cx="15" cy="20" rx="12" ry="7" fill="#F472B6" fill-opacity="0.7"/>
      <ellipse cx="85" cy="20" rx="12" ry="7" fill="#F472B6" fill-opacity="0.7"/>
      <path d="M7 10 L25 10 M75 10 L93 10 M7 20 L22 23 M78 23 L93 20" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },

  // COMIC BUBBLES
  {
    id: 'comic_speech_pow',
    name: 'Boom Speech Blast',
    emojiFallback: '💥',
    category: 'comic',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100">
      <polygon points="60,10 75,30 95,15 90,40 115,45 92,60 105,85 78,75 70,95 55,75 35,90 40,65 15,60 38,45 25,20 50,30" fill="#EF4444" stroke="#000000" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="60,17 72,33 88,23 84,43 104,47 86,58 96,78 74,70 68,85 56,70 39,81 43,61 23,57 41,45 31,26 51,34" fill="#FBBF24" stroke="#D97706" stroke-width="1" stroke-linejoin="round"/>
      <text x="60" y="58" font-family="'Impact', 'Arial Black', sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" stroke="#000000" stroke-width="2" text-anchor="middle" transform="rotate(-10 60 55)">BOOM!</text>
    </svg>`
  },
  {
    id: 'comic_cloud_omg',
    name: 'Cloudly OMG Bubble',
    emojiFallback: '💭',
    category: 'comic',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" width="120" height="90">
      <path d="M30 40 C15 40, 15 20, 35 20 C35 10, 60 5, 75 20 C90 10, 105 20, 100 40 C115 45, 110 65, 95 65 C90 85, 45 85, 35 65 C15 65, 15 45, 30 40 Z" fill="#3B82F6" stroke="#1D4ED8" stroke-width="4" stroke-linejoin="round"/>
      <path d="M25 78 A4 4 0 1 1 21 74 Z M15 84 A5 5 0 1 1 10 79 Z" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3"/>
      <text x="60" y="52" font-family="'Impact', 'Arial Black', sans-serif" font-size="20" font-weight="bold" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">OMG!</text>
    </svg>`
  },
  {
    id: 'comic_heart_love',
    name: 'Kawaii Love Bubble',
    emojiFallback: '❤️',
    category: 'comic',
    svgString: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="100" height="90">
      <path d="M12,40 C12,15 45,5 50,30 C55,5 88,15 88,40 C88,68 53,88 50,88 C47,88 12,68 12,40 Z" fill="#EC4899" stroke="#9D174D" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="35" cy="30" r="10" fill="#F472B6" fill-opacity="0.5"/>
      <ellipse cx="32" cy="27" rx="5" ry="2" fill="#FFFFFF" transform="rotate(-30 32 27)"/>
      <text x="50" y="55" font-family="'Comic Sans MS', cursive, sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF" text-anchor="middle">LOVE</text>
    </svg>`
  }
];

export function svgToDataUrl(svgStr: string): string {
  const cleanedSvg = svgStr.replace(/\s+/g, ' ');
  return `data:image/svg+xml;utf8,${encodeURIComponent(cleanedSvg)}`;
}
