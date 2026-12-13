// Hand-drawn SVG sprites for the hero and every creature of the Verdigris Court.
// All art is code: no image files, no network.

export function heroSprite(size = 190) {
  return `<svg class="sprite" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="The Emberbound knight">
    <ellipse cx="100" cy="186" rx="52" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M62 182 L74 96 L126 96 L140 182 L118 182 L104 128 L92 182 Z" fill="#14532d"/>
    <path d="M58 100 Q100 74 142 100 L136 150 Q100 164 64 150 Z" fill="#2f8f7a"/>
    <path d="M58 100 Q100 74 142 100 L140 116 Q100 94 60 116 Z" fill="#f2c14e"/>
    <circle cx="100" cy="118" r="13" fill="#0a2e2a" stroke="#f2c14e" stroke-width="3"/>
    <path d="M100 108 c4 6 7 9 7 13 a7 7 0 1 1 -14 0 c0-4 3-7 7-13z" fill="#f6a83c"/>
    <path d="M64 104 Q34 118 30 152 L52 156 Q58 128 72 116 Z" fill="#1d6b57"/>
    <path d="M22 128 Q12 158 30 178 Q52 170 56 140 Q40 122 22 128Z" fill="#b87333" stroke="#f2c14e" stroke-width="3"/>
    <path d="M39 138 l3 12 12 1 -9 8 3 12 -9-7 -9 7 3-12 -9-8 12-1z" fill="#ffe9a8"/>
    <path d="M138 102 Q168 88 178 56 L162 48 Q150 76 128 88Z" fill="#1d6b57"/>
    <path d="M172 60 L196 8 L186 4 L158 50Z" fill="#e8f4f0" stroke="#9fc4b2" stroke-width="2"/>
    <rect x="152" y="52" width="26" height="7" rx="3" transform="rotate(-52 165 55)" fill="#b98a2e"/>
    <circle cx="100" cy="62" r="27" fill="#f0c8a0"/>
    <path d="M72 62 a28 28 0 0 1 56 0 l0 6 q-28-14-56 0Z" fill="#2f8f7a"/>
    <path d="M100 30 q4-16 18-22 q-2 14-10 24Z" fill="#f2c14e"/>
    <path d="M84 88 q16 10 32 0 l-4 14 q-12 6-24 0Z" fill="#c94f6d"/>
    <circle cx="90" cy="64" r="3.2" fill="#24382a"/><circle cx="110" cy="64" r="3.2" fill="#24382a"/>
    <path d="M92 76 q8 5 16 0" stroke="#8a5a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="72" r="5" fill="rgba(228,87,46,0.45)"/><circle cx="120" cy="72" r="5" fill="rgba(228,87,46,0.45)"/>
  </svg>`;
}

const SHAPES = {
  sprout: (b, d, a) => `
    <path d="M100 178 Q86 120 92 84 L108 84 Q114 120 100 178Z" fill="${d}"/>
    <path d="M100 96 Q52 92 38 44 Q88 40 102 82Z" fill="${b}"/>
    <path d="M100 96 Q148 92 162 44 Q112 40 98 82Z" fill="${b}"/>
    <path d="M100 88 Q96 40 118 18 Q134 52 110 86Z" fill="${a}"/>
    <circle cx="100" cy="122" r="34" fill="${b}"/>
    <circle cx="87" cy="116" r="5" fill="#10241a"/><circle cx="113" cy="116" r="5" fill="#10241a"/>
    <path d="M84 140 q16-10 32 0 l-6 12 h-20Z" fill="#10241a"/>
    <path d="M90 133 l4 8 4-8 M104 133 l4 8 4-8" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M70 150 q-24 8-30 26 M130 150 q24 8 30 26" stroke="${d}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  moth: (b, d, a) => `
    <ellipse cx="52" cy="92" rx="48" ry="30" transform="rotate(-28 52 92)" fill="${b}" opacity="0.92"/>
    <ellipse cx="148" cy="92" rx="48" ry="30" transform="rotate(28 148 92)" fill="${b}" opacity="0.92"/>
    <circle cx="44" cy="84" r="13" fill="${d}"/><circle cx="156" cy="84" r="13" fill="${d}"/>
    <circle cx="44" cy="84" r="6" fill="${a}"/><circle cx="156" cy="84" r="6" fill="${a}"/>
    <ellipse cx="100" cy="118" rx="26" ry="52" fill="${d}"/>
    <path d="M78 96 h44 M76 118 h48 M80 140 h40" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="62" r="22" fill="${b}"/>
    <circle cx="91" cy="60" r="5.5" fill="#241743"/><circle cx="109" cy="60" r="5.5" fill="#241743"/>
    <path d="M88 44 q-16-22-32-24 M112 44 q16-22 32-24" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="19" r="6" fill="${a}"/><circle cx="146" cy="19" r="6" fill="${a}"/>`,
  snail: (b, d, a) => `
    <path d="M30 176 Q26 138 78 132 L150 132 Q178 140 176 176Z" fill="#8fae94"/>
    <circle cx="92" cy="96" r="62" fill="${b}"/>
    <circle cx="92" cy="96" r="46" fill="${d}"/>
    <circle cx="92" cy="96" r="31" fill="${b}"/>
    <circle cx="92" cy="96" r="17" fill="${a}"/>
    <circle cx="92" cy="96" r="7" fill="${d}"/>
    <path d="M150 132 q6-38 30-48" stroke="#8fae94" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="184" cy="80" r="11" fill="#a8c8ae"/>
    <circle cx="186" cy="78" r="4.5" fill="#10241a"/>
    <path d="M164 96 q-4-26 8-40" stroke="#8fae94" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="174" cy="52" r="8" fill="#a8c8ae"/><circle cx="175" cy="51" r="3.4" fill="#10241a"/>
    <path d="M168 118 q8 6 16 0" stroke="#4a6b4f" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  jester: (b, d, a) => `
    <path d="M70 182 L84 104 L116 104 L132 182 L112 182 L100 138 L88 182Z" fill="${d}"/>
    <path d="M66 108 Q100 88 134 108 L128 148 Q100 158 72 148Z" fill="${a}"/>
    <path d="M100 96 L84 148 L100 156 L116 148Z" fill="${b}"/>
    <path d="M68 110 Q38 122 30 92 M132 110 Q162 122 170 92" stroke="${d}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="29" cy="88" r="10" fill="${b}"/><circle cx="171" cy="88" r="10" fill="${b}"/>
    <circle cx="100" cy="64" r="30" fill="${b}"/>
    <path d="M74 48 Q44 30 40 4 Q72 8 84 38Z" fill="${a}"/>
    <path d="M126 48 Q156 30 160 4 Q128 8 116 38Z" fill="${d}"/>
    <path d="M100 40 Q100 12 116 2 Q124 28 108 42Z" fill="#f2c14e"/>
    <circle cx="39" cy="6" r="7" fill="#f2c14e"/><circle cx="161" cy="6" r="7" fill="#f2c14e"/><circle cx="118" cy="4" r="7" fill="${a}"/>
    <path d="M82 60 l8 6 M90 60 l-8 6" stroke="#241743" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="112" cy="63" r="4" fill="#241743"/>
    <path d="M82 80 q18 14 36 0" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="72" r="5" fill="${a}"/>`,
  hound: (b, d, a) => `
    <path d="M38 150 Q30 104 84 96 L138 96 Q168 104 164 142 L150 178 L132 178 L128 146 L76 146 L66 178 L48 178Z" fill="${b}"/>
    <path d="M52 104 l-14-30 22 8 M84 98 l-6-34 20 14 M118 96 l4-34 16 18" fill="${d}"/>
    <path d="M140 108 Q178 96 186 64 L156 52 Q138 78 128 94Z" fill="${b}"/>
    <path d="M156 52 l30 12-8 16-26-6Z" fill="${d}"/>
    <circle cx="160" cy="72" r="5" fill="${a}"/>
    <path d="M168 84 l6 12 6-10 M182 82 l4 11 6-9" stroke="#fff" stroke-width="3.4" fill="none"/>
    <path d="M138 60 l-8-26 20 12Z" fill="${d}"/>
    <path d="M40 140 q-28 4-34-22" stroke="${d}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="96" cy="122" r="7" fill="${a}" opacity="0.75"/><circle cx="122" cy="130" r="5" fill="${a}" opacity="0.75"/>`,
  widow: (b, d, a) => `
    <path d="M64 120 Q20 96 14 48 M70 134 Q22 132 6 100 M136 120 Q180 96 186 48 M130 134 Q178 132 194 100" stroke="${d}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M72 148 Q40 168 34 192 M128 148 Q160 168 166 192" stroke="${d}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="46" ry="42" fill="${b}"/>
    <path d="M100 96 l14 26-14 30-14-30Z" fill="${a}" opacity="0.85"/>
    <circle cx="100" cy="78" r="27" fill="${d}"/>
    <circle cx="88" cy="74" r="6" fill="${a}"/><circle cx="112" cy="74" r="6" fill="${a}"/>
    <circle cx="79" cy="86" r="4" fill="${a}"/><circle cx="121" cy="86" r="4" fill="${a}"/>
    <path d="M86 94 l4 14 6-12 M114 94 l-4 14-6-12" stroke="#e8f4f0" stroke-width="4" fill="none"/>
    <path d="M74 58 Q100 40 126 58 L118 44 Q100 34 82 44Z" fill="${a}" opacity="0.6"/>`,
  knight: (b, d, a) => `
    <path d="M64 184 L76 108 L124 108 L138 184 L116 184 L102 138 L90 184Z" fill="${d}"/>
    <path d="M54 112 Q100 84 146 112 L140 156 Q100 170 60 156Z" fill="${b}"/>
    <path d="M100 96 l12 22-12 26-12-26Z" fill="${a}"/>
    <path d="M58 114 Q26 128 24 164 L48 168 Q52 138 68 126Z" fill="${d}"/>
    <path d="M14 130 Q6 164 26 186 Q50 176 52 142 Q34 124 14 130Z" fill="#14532d" stroke="${a}" stroke-width="3"/>
    <path d="M33 142 l2 10 10 1-8 7 2 10-8-6-8 6 2-10-8-7 10-1Z" fill="${a}"/>
    <path d="M144 110 Q174 96 184 64 L166 56 Q154 84 132 96Z" fill="${d}"/>
    <path d="M178 66 L198 14 L188 10 L162 54Z" fill="#e8f4f0" stroke="#9fc4b2" stroke-width="2"/>
    <path d="M70 66 a30 30 0 0 1 60 0 l-4 30 q-26 10-52 0Z" fill="${b}"/>
    <rect x="82" y="62" width="36" height="8" rx="4" fill="#0a1f18"/>
    <circle cx="92" cy="66" r="3" fill="${a}"/><circle cx="108" cy="66" r="3" fill="${a}"/>
    <path d="M100 36 q-2-24 16-34 q4 20-6 36Z" fill="#c94f6d"/>
    <path d="M84 84 h32" stroke="${a}" stroke-width="4" stroke-linecap="round"/>`,
  queen: (b, d, a) => `
    <path d="M100 44 L52 190 L148 190Z" fill="${b}"/>
    <path d="M100 44 L72 190 L128 190Z" fill="${d}"/>
    <path d="M52 190 Q100 172 148 190 L148 196 L52 196Z" fill="${a}"/>
    <path d="M84 120 q16 12 32 0 M78 150 q22 14 44 0" stroke="${a}" stroke-width="3.4" fill="none" opacity="0.8"/>
    <path d="M78 84 Q44 96 34 128 M122 84 Q156 96 166 128" stroke="${b}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="33" cy="132" r="9" fill="#e8e3d5"/><circle cx="167" cy="132" r="9" fill="#e8e3d5"/>
    <circle cx="100" cy="58" r="26" fill="#e8e3d5"/>
    <ellipse cx="89" cy="56" rx="5" ry="8" fill="#14121d"/><ellipse cx="111" cy="56" rx="5" ry="8" fill="#14121d"/>
    <path d="M92 76 q8 5 16 0" stroke="#8a5a6d" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M70 44 L76 14 L92 34 L100 6 L108 34 L124 14 L130 44 Q100 54 70 44Z" fill="${a}"/>
    <circle cx="76" cy="12" r="5" fill="#c94f6d"/><circle cx="100" cy="4" r="5.5" fill="#9fd8e8"/><circle cx="124" cy="12" r="5" fill="#c94f6d"/>
    <circle cx="100" cy="96" r="10" fill="#0a2e2a" stroke="${a}" stroke-width="3"/>
    <path d="M100 88 c3 5 6 7 6 11 a6 6 0 1 1-12 0 c0-4 3-6 6-11z" fill="#c94f6d"/>`,
};

export function enemySprite(def, size = 190) {
  const draw = SHAPES[def.shape] || SHAPES.sprout;
  return `<svg class="sprite" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${def.name}">
    <ellipse cx="100" cy="190" rx="56" ry="8" fill="rgba(0,0,0,0.4)"/>
    ${draw(def.body, def.dark, def.accent)}
  </svg>`;
}
