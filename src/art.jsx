// 사이트의 모든 그림은 이 파일의 SVG로 그립니다. 색은 협회 로고에서 가져왔습니다.
export const C = {
  ink: '#2A1A10', brown: '#7A4A28', orange: '#DB7526', gold: '#DDA822', honey: '#F2CE72', sand: '#F6E6C6',
  white: '#FFFFFF', rust: '#B4501E', pine: '#2F5F59', mist: '#DDE6DF',
  pineD: '#264F49', goldD: '#C08F16', honeyD: '#E0B655', skin: '#F5CBA7', shade: '#E3A97F', grey: '#B3A89C',
}

/* ───────── 인물 ───────── */

function Face({ x = 0, eyes = 'smile', glasses, brow = C.ink, mouth = 'open', skin = C.skin }) {
  return <g transform={`translate(${x} 0)`}>
    <circle cx="103" cy="143" r="11" fill={skin} /><circle cx="197" cy="143" r="11" fill={skin} />
    <path d="M103 122C103 84 197 84 197 122C197 170 178 199 150 199C122 199 103 170 103 122Z" fill={skin} />
    <g fill="none" stroke={brow} strokeWidth="4.5" strokeLinecap="round">
      <path d="M121 123q9-6 18-2" /><path d="M161 121q9-4 18 2" />
    </g>
    {eyes === 'smile'
      ? <g fill="none" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round"><path d="M122 141q8-9 16 0" /><path d="M162 141q8-9 16 0" /></g>
      : <g fill={C.ink}><ellipse cx="130" cy="139" rx="4.6" ry="5.4" /><ellipse cx="170" cy="139" rx="4.6" ry="5.4" /></g>}
    <path d="M150 143q6 10-2 13" fill="none" stroke={C.shade} strokeWidth="4" strokeLinecap="round" />
    <g fill={C.orange} opacity=".26"><circle cx="118" cy="159" r="10" /><circle cx="182" cy="159" r="10" /></g>
    {mouth === 'open'
      ? <><path d="M131 166Q150 171 169 166Q166 187 150 187Q134 187 131 166Z" fill="#8C3516" /><path d="M134 167.5Q150 171.5 166 167.5L165 173Q150 177 135 173Z" fill="#fff" /></>
      : <path d="M134 168q16 14 32 0" fill="none" stroke="#8C3516" strokeWidth="4.5" strokeLinecap="round" />}
    {glasses && <g fill="none" stroke={C.ink} strokeWidth="4"><rect x="111" y="126" width="34" height="27" rx="12" /><rect x="155" y="126" width="34" height="27" rx="12" /><path d="M145 136q5-4 10 0" /></g>}
  </g>
}

// 뒤쪽 머리와 앞머리를 나눠 얼굴 앞뒤에 겹칩니다.
const hair = {
  bob: { back: 'M84 132C78 56 222 56 216 132L219 184C219 206 193 210 185 192H115C107 210 81 206 81 184Z',
    front: 'M99 130C97 88 128 74 164 80C158 104 132 124 99 130ZM160 79C190 82 203 104 201 130C182 122 166 104 160 79Z' },
  crop: { back: 'M94 130C86 70 214 66 207 130L203 142H97Z',
    front: 'M96 134C84 74 122 56 160 60C208 62 216 100 204 134C201 116 196 107 188 102C160 110 134 106 116 98C107 106 100 116 96 134Z' },
  tail: { back: 'M92 132C86 66 214 66 208 132L200 150H100ZM196 84C236 76 252 118 240 168C236 188 226 200 218 206C224 172 218 132 192 110Z',
    front: 'M99 128C98 86 128 72 150 72C176 72 203 88 201 128C196 108 178 94 156 90C132 94 108 104 99 128Z' },
  long: { back: 'M84 132C76 54 224 54 216 132C216 166 232 190 228 226C224 252 194 254 186 232L184 180H116L114 232C106 254 76 252 72 226C68 190 84 166 84 132Z',
    front: 'M99 134C96 86 124 74 146 78C144 104 124 126 99 134ZM144 77C184 70 206 96 201 134C176 126 152 108 144 77Z' },
  wave: { back: 'M93 132C82 66 218 62 207 132L203 146H97Z',
    front: 'M97 134C82 116 84 84 104 76C112 54 142 54 154 62C178 50 206 64 206 86C218 100 212 122 203 134C202 116 194 106 182 104C172 108 160 102 152 98C138 108 118 104 110 106C102 112 98 122 97 134Z' },
  pixie: { back: 'M90 132C80 60 220 60 210 132C214 152 208 164 199 168V130H101V168C92 164 86 152 90 132Z',
    front: 'M98 136C94 92 116 72 150 72C190 72 208 96 202 136C198 122 192 114 184 110C160 112 142 104 130 94C126 112 112 124 98 136Z' },
  dandy: { back: 'M93 130C84 66 216 62 208 130L203 144H97Z',
    front: 'M96 136C82 80 112 56 150 58C194 56 218 84 204 136C202 124 199 118 194 114L184 120L176 106L160 119L148 104L132 119L122 106L108 121C102 124 98 128 96 136Z' },
  bangs: { back: 'M84 134C76 56 224 56 216 134L220 198C212 220 192 214 186 200H114C108 214 88 220 80 198Z',
    front: 'M99 126C97 84 126 72 150 72C174 72 203 84 201 126C186 118 168 115 150 115C132 115 114 118 99 126Z' },
}

const Body = ({ fill }) => <path d="M22 420C22 330 26 280 66 256C88 243 110 238 126 233H174C190 238 212 243 234 256C274 280 278 330 278 420Z" fill={fill} />
const Neck = () => <><path d="M128 176H172V230C172 252 128 252 128 230Z" fill={C.skin} /><path d="M128 190C140 204 160 204 172 190V204C160 216 140 214 128 206Z" fill={C.shade} opacity=".7" /></>

const outfits = {
  blazer: c => <><Body fill={c} /><path d="M122 233L150 330L178 233L166 226H134Z" fill={C.white} /><Neck /><path d="M122 232L104 252L116 272L108 282L150 352L150 326ZM178 232L196 252L184 272L192 282L150 352L150 326Z" fill={C.ink} opacity=".16" /><circle cx="150" cy="374" r="5" fill={C.ink} opacity=".45" /></>,
  suit: c => <><Body fill={c} /><path d="M120 234L150 336L180 234Z" fill={C.sand} /><Neck /><path d="M126 228L150 258L132 278L114 240ZM174 228L150 258L168 278L186 240Z" fill={C.white} /><path d="M112 238L102 262L114 278L150 356V330ZM188 238L198 262L186 278L150 356V330Z" fill="#fff" opacity=".13" /></>,
  tee: c => <><Body fill={c} /><Neck /><path d="M122 233C124 266 176 266 178 233" fill="none" stroke="#fff" strokeWidth="7" opacity=".55" /></>,
  apron: (c, d) => <><Body fill={c} /><Neck /><path d="M124 232C128 262 172 262 176 232" fill="none" stroke="#fff" strokeWidth="5" opacity=".6" /><path d="M104 420V296C104 288 110 284 116 284H184C190 284 196 288 196 296V420Z" fill={d} /><path d="M112 288L96 246M188 288L204 246" stroke={d} strokeWidth="10" /><path d="M126 336H174V356C174 368 126 368 126 356Z" fill="#fff" opacity=".28" /></>,
  knit: c => <><Body fill={c} /><Neck /><path d="M126 228L150 252L128 272L112 240ZM174 228L150 252L172 272L188 240Z" fill={C.white} /><path d="M64 330V420M236 330V420" stroke={C.ink} strokeWidth="4" opacity=".14" /></>,
  shirt: c => <><Body fill={c} /><Neck /><path d="M124 228L150 258L128 284L106 244ZM176 228L150 258L172 284L194 244Z" fill="#fff" opacity=".34" /><path d="M150 262V420" stroke="#fff" strokeWidth="4" opacity=".5" /><g fill="#fff" opacity=".85"><circle cx="150" cy="296" r="4" /><circle cx="150" cy="332" r="4" /><circle cx="150" cy="368" r="4" /></g></>,
  cardigan: (c, d) => <><Body fill={c} /><path d="M118 234L132 420H168L182 234Z" fill={d} /><Neck /><path d="M124 231C130 260 170 260 176 231" fill="none" stroke={C.ink} strokeWidth="4" opacity=".14" /><g fill={C.sand}><circle cx="124" cy="330" r="5" /><circle cx="126" cy="364" r="5" /></g></>,
}

export function Person({ style, color = C.ink, outfit, fill, fill2, face = {}, extra }) {
  const h = hair[style]
  return <>
    <path d={h.back} fill={color} />
    {outfits[outfit](fill, fill2)}
    <Face {...face} />
    <path d={h.front} fill={color} />
    {extra}
  </>
}

const earrings = <g fill={C.gold}><circle cx="101" cy="160" r="5" /><circle cx="199" cy="160" r="5" /></g>
const portraits = {
  '01': { bg: C.honey, style: 'bob', color: '#4A2C1A', outfit: 'blazer', fill: C.orange, extra: earrings },
  '02': { bg: '#E7D3B1', style: 'crop', color: C.ink, outfit: 'suit', fill: C.pine, face: { glasses: true, eyes: 'dot', mouth: 'line' } },
  '03': { bg: '#F3B98A', style: 'tail', color: '#33201A', outfit: 'tee', fill: C.pine },
  '04': { bg: C.mist, style: 'long', color: '#5B3420', outfit: 'apron', fill: C.honey, fill2: C.brown, face: { eyes: 'dot' } },
  '05': { bg: C.gold, style: 'wave', color: C.grey, outfit: 'knit', fill: C.brown, face: { brow: '#8D8175' } },
  '06': { bg: '#F0C9A6', style: 'pixie', color: C.ink, outfit: 'blazer', fill: C.rust, face: { eyes: 'dot' }, extra: earrings },
  '07': { bg: C.sand, style: 'dandy', color: '#2B1C14', outfit: 'shirt', fill: C.orange, face: { mouth: 'line' } },
  '08': { bg: '#D9C7AE', style: 'bangs', color: '#6A3F26', outfit: 'cardigan', fill: C.gold, fill2: C.white },
}

export function Portrait({ id, name }) {
  const { bg, ...p } = portraits[id]
  return <svg className="portrait" viewBox="0 0 300 340" role="img" aria-label={`${name} 강사 일러스트`} preserveAspectRatio="xMidYMax slice">
    <rect width="300" height="340" fill={bg} />
    <g fill="none" stroke="#fff" strokeWidth="26" opacity=".3"><circle cx="150" cy="340" r="190" /><circle cx="150" cy="340" r="250" /></g>
    <Person {...p} />
  </svg>
}

/* ───────── 분야별 장면 ───────── */

const Arm = ({ d, fill, w = 46 }) => <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
const Hand = ({ x, y, r = 19 }) => <circle cx={x} cy={y} r={r} fill={C.skin} />
const Note = ({ x, y, s = 1, fill = C.ink }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}><ellipse cx="0" cy="34" rx="12" ry="9" transform="rotate(-18 0 34)" /><ellipse cx="38" cy="26" rx="12" ry="9" transform="rotate(-18 38 26)" /><path d="M7 32V-8L48-17V24H42V-4L13 3V32Z" /></g>

export function Ball({ x, y, r, a = C.orange, b = C.white, c = C.gold }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 50})`}>
    <circle r="50" fill={a} /><path d="M-14-48C14-26 14 26-14 48A50 50 0 0 0 14 48C40 22 40-22 14-48A50 50 0 0 0-14-48Z" fill={b} />
    <path d="M14-48C40-22 40 22 14 48A50 50 0 0 0 50 0A50 50 0 0 0 14-48Z" fill={c} />
    <circle cx="-3" cy="-43" r="7" fill={C.ink} opacity=".75" />
  </g>
}

function Guitar() {
  return <g transform="translate(-6 -22) rotate(-24 150 350) scale(1.06)">
    <path d="M196 338H336V356H196Z" fill={C.ink} /><path d="M330 328H372C378 328 378 366 372 366H330Z" fill={C.brown} />
    <g stroke={C.sand} strokeWidth="3"><path d="M232 338V356M262 338V356M292 338V356" /></g>
    <path d="M40 348C40 300 96 292 122 314C136 324 146 322 158 314C182 298 222 308 222 348C222 388 182 398 158 382C146 374 136 372 122 382C96 404 40 396 40 348Z" fill={C.orange} />
    <path d="M52 348C52 312 96 304 118 324C134 336 148 334 162 325C182 314 210 320 210 348C210 376 182 382 162 371C148 362 134 360 118 372C96 392 52 384 52 348Z" fill={C.honey} />
    <circle cx="146" cy="348" r="19" fill={C.ink} /><rect x="78" y="332" width="10" height="32" rx="3" fill={C.brown} />
    <path d="M84 342H330M84 348H330M84 354H330" stroke={C.white} strokeWidth="1.6" />
  </g>
}

export function Flower({ x, y, r = 20, petal = C.white, core = C.gold, n = 5 }) {
  return <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => <ellipse key={i} cx="0" cy={-r * .62} rx={r * .42} ry={r * .6} fill={petal} transform={`rotate(${i * 360 / n})`} />)}
    <circle r={r * .3} fill={core} />
  </g>
}

export function Fan({ x = 0, y = 0, s = 1, rot = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-7" y="54" width="14" height="86" rx="7" fill={C.brown} />
    <circle r="70" fill={C.white} />
    <g stroke={C.honey} strokeWidth="3" strokeLinecap="round">{[-44, -30, -15, 0, 15, 30, 44].map(a => <path key={a} d={`M0 66L${a * 1.25} ${24 - Math.abs(a) * .12}`} />)}</g>
    <circle r="70" fill="none" stroke={C.gold} strokeWidth="5" />
    <Flower x={-20} y={-18} r={25} petal={C.orange} core={C.honey} /><Flower x={26} y={-34} r={17} petal={C.gold} core={C.rust} />
    <path d="M10 18C18 0 34-4 46-2C44 12 30 22 10 18Z" fill={C.pine} /><path d="M-6 14C-22 14-34 6-40-2" fill="none" stroke={C.pine} strokeWidth="4" strokeLinecap="round" />
  </g>
}

const scenes = {
  '레크리에이션': <>
    <Ball x={150} y={6} r={64} />
    <Person style="bob" color="#4A2C1A" outfit="tee" fill={C.rust} extra={earrings} />
    <Arm d="M60 300C18 226 30 120 86 58" fill={C.rust} /><Arm d="M240 300C282 226 270 120 214 58" fill={C.rust} />
    <Hand x={91} y={44} /><Hand x={209} y={44} />
  </>,
  '음악·실버합창': <>
    <Note x={26} y={40} s={1.1} fill={C.white} /><Note x={226} y={6} s={1.3} fill={C.ink} />
    <Person style="crop" color={C.ink} outfit="shirt" fill={C.pine} face={{ glasses: true }} />
    <Arm d="M250 304C300 344 314 318 280 290" fill={C.pineD} w={42} />
    <Guitar /><Hand x={264} y={276} />
    <Arm d="M46 306C18 330 34 342 112 322" fill={C.pineD} w={42} /><Hand x={134} y={318} />
  </>,
  '건강·체조': <>
    <Person style="tail" color="#33201A" outfit="tee" fill={C.gold} />
    <Arm d="M62 302C6 226 34 92 146 40" fill={C.gold} /><Hand x={168} y={32} />
    <Arm d="M240 300C292 330 280 370 222 382" fill={C.goldD} /><Hand x={206} y={384} />
    <path d="M226 44A150 150 0 0 1 266 118M252 22A180 180 0 0 1 288 96" fill="none" stroke={C.white} strokeWidth="9" strokeLinecap="round" opacity=".85" />
  </>,
  '공예·미술': <>
    <Person style="long" color="#5B3420" outfit="apron" fill={C.honey} fill2={C.brown} face={{ eyes: 'dot' }} />
    <g transform="rotate(24 252 210)"><rect x="246" y="142" width="12" height="108" rx="5" fill={C.brown} /><path d="M243 150H261V130C261 112 252 100 252 100C252 100 243 112 243 130Z" fill={C.orange} /><rect x="243" y="146" width="18" height="14" fill={C.sand} /></g>
    <Arm d="M244 312C292 316 284 284 256 260" fill={C.honeyD} /><Hand x={246} y={246} />
    <Arm d="M48 318C14 372 46 404 84 392" fill={C.honeyD} /><Fan x={78} y={258} s={1.02} rot={-10} /><Hand x={98} y={384} />
  </>,
  '웃음치료·소통': <>
    <g transform="translate(212 6)"><path d="M-44-34H52C70-34 80-22 80-6V22C80 40 70 50 52 50H-8L-34 76L-30 50H-44C-62 50-70 40-70 22V-6C-70-22-62-34-44-34Z" fill={C.white} /><path d="M-24 10Q4 38 32 10" fill="none" stroke={C.orange} strokeWidth="9" strokeLinecap="round" /><circle cx="-14" cy="-8" r="6" fill={C.ink} /><circle cx="22" cy="-8" r="6" fill={C.ink} /></g>
    <Person style="wave" color={C.grey} outfit="knit" fill={C.pine} face={{ brow: '#8D8175' }} />
    <Arm d="M58 304C4 292 8 226 32 178" fill={C.pine} /><Hand x={36} y={164} />
    <Arm d="M242 306C292 350 240 384 184 356" fill={C.pineD} /><Hand x={166} y={346} />
  </>,
}
export const sceneColor = {
  '레크리에이션': C.white, '음악·실버합창': C.orange, '건강·체조': C.brown, '공예·미술': C.mist, '웃음치료·소통': C.honey,
}

export function Scene({ field }) {
  return <svg className="scene" viewBox="0 0 300 400" aria-hidden="true" preserveAspectRatio="xMidYMax meet">{scenes[field]}</svg>
}

/* ───────── 정기클래스 그림 (320×260) ───────── */

const Leaf = ({ x, y, rot = 0, s = 1, fill = C.orange }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M0-34C16-24 22-6 0 30C-22-6-16-24 0-34Z" fill={fill} /><path d="M0-20V40" stroke={C.ink} strokeWidth="2.6" opacity=".55" strokeLinecap="round" /></g>
const Maraca = ({ x, y, rot, a, b }) => <g transform={`translate(${x} ${y}) rotate(${rot})`}><rect x="-6" y="30" width="12" height="72" rx="6" fill={C.brown} /><ellipse rx="32" ry="38" fill={a} /><path d="M-31-8H31A34 38 0 0 1 31 10H-31A34 38 0 0 1-31-8Z" fill={b} /></g>
const Dumbbell = ({ x, y, rot = 0, s = 1, fill = C.ink }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x="-52" y="-7" width="104" height="14" rx="7" fill={C.brown} /><rect x="-66" y="-30" width="24" height="60" rx="9" fill={fill} /><rect x="42" y="-30" width="24" height="60" rx="9" fill={fill} /><rect x="-78" y="-18" width="14" height="36" rx="6" fill={fill} /><rect x="64" y="-18" width="14" height="36" rx="6" fill={fill} /></g>

const classArt = {
  '3': <>
    <path d="M40 206C72 118 130 236 158 150C182 78 232 168 270 76" fill="none" stroke={C.white} strokeWidth="24" strokeLinecap="round" />
    <path d="M40 206C72 118 130 236 158 150" fill="none" stroke={C.orange} strokeWidth="24" strokeLinecap="round" />
    <path d="M270 76L296 34" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
    <Ball x={102} y={74} r={48} a={C.rust} b={C.white} c={C.orange} /><Ball x={238} y={206} r={30} a={C.brown} b={C.sand} c={C.gold} />
  </>,
  '4': <>
    <circle cx="164" cy="132" r="112" fill="#fff" opacity=".34" /><path d="M170 24V232" stroke={C.white} strokeWidth="5" strokeDasharray="2 14" strokeLinecap="round" />
    <path d="M112 132V170M112 172H214V240M124 172V240" fill="none" stroke={C.ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /><path d="M112 108V172" stroke={C.ink} strokeWidth="11" strokeLinecap="round" />
    <circle cx="170" cy="54" r="27" fill={C.skin} /><path d="M143 56C138 18 198 14 197 46C184 48 172 44 164 38C162 52 154 60 143 56Z" fill={C.ink} />
    <circle cx="184" cy="56" r="3.2" fill={C.ink} /><path d="M179 67q7 5 12-1" fill="none" stroke="#8C3516" strokeWidth="3" strokeLinecap="round" />
    <path d="M168 104V148" stroke={C.orange} strokeWidth="46" strokeLinecap="round" />
    <path d="M168 156H226V222" fill="none" stroke={C.pine} strokeWidth="29" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M168 106L190 140L216 146" fill="none" stroke={C.rust} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" /><circle cx="220" cy="146" r="10" fill={C.skin} />
    <path d="M214 240H254C254 226 244 222 232 222H214Z" fill={C.ink} />
  </>,
  '5': <>
    {[[62, 74, -7, 0], [160, 62, 3, 1], [258, 76, 8, 2], [70, 186, 5, 2], [166, 192, -4, 0], [256, 190, 6, 3]].map(([x, y, r, k], i) =>
      <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x="-38" y="-50" width="76" height="100" rx="13" fill={k === 3 ? C.rust : C.white} />
        {k === 0 && <Flower x={0} y={0} r={30} petal={C.orange} core={C.honey} />}
        {k === 1 && <g><circle r="15" fill={C.gold} />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d="M0-22V-31" stroke={C.gold} strokeWidth="6.5" strokeLinecap="round" transform={`rotate(${a})`} />)}</g>}
        {k === 2 && <path d="M0 24C-36 0-26-26-10-24C-4-23 0-17 0-13C0-17 4-23 10-24C26-26 36 0 0 24Z" fill={C.rust} />}
        {k === 3 && <g fill="none" stroke={C.honey} strokeWidth="6" strokeLinecap="round"><path d="M-24 18A24 24 0 0 1 24 18M-13 18A13 13 0 0 1 13 18M0-28V-16" /></g>}
      </g>)}
  </>,
  '6': <>
    <circle cx="112" cy="128" r="84" fill={C.orange} /><path d="M44 78A84 84 0 0 1 180 78" fill="none" stroke={C.rust} strokeWidth="7" opacity=".55" /><path d="M30 112A84 84 0 0 0 194 112" fill="none" stroke={C.rust} strokeWidth="7" opacity=".55" /><path d="M36 164A84 84 0 0 0 188 164" fill="none" stroke={C.rust} strokeWidth="7" opacity=".55" />
    <ellipse cx="80" cy="82" rx="18" ry="11" fill="#fff" opacity=".5" transform="rotate(-38 80 82)" />
    <path d="M206 44C270 30 306 78 270 104C240 126 216 92 246 76" fill="none" stroke={C.pine} strokeWidth="17" strokeLinecap="round" />
    <Dumbbell x={222} y={194} rot={-10} s={1.02} />
  </>,
  '7': <>
    <circle cx="214" cy="84" r="50" fill={C.gold} />
    <path d="M0 142C40 120 80 120 120 142S200 164 240 142S300 126 320 136V260H0Z" fill={C.white} opacity=".95" />
    <path d="M0 180C40 158 80 158 120 180S200 202 240 180S300 164 320 174V260H0Z" fill={C.mist} />
    <path d="M0 218C40 196 80 196 120 218S200 240 240 218S300 202 320 212V260H0Z" fill={C.pine} />
    <path d="M70 128L92 44C126 58 138 92 134 128Z" fill={C.orange} /><path d="M66 128L86 60C62 72 48 98 46 128Z" fill={C.sand} /><path d="M38 134H146C140 154 126 160 112 160H72C56 160 44 154 38 134Z" fill={C.ink} />
  </>,
  '9': <>
    <g><rect x="28" y="34" width="86" height="112" rx="10" fill={C.orange} transform="rotate(-12 71 90)" /><rect x="92" y="24" width="86" height="112" rx="10" fill={C.white} transform="rotate(4 135 80)" /></g>
    <path d="M118 158C118 100 180 72 236 84C296 96 312 150 286 180C272 196 256 180 240 188C222 198 240 220 218 232C176 246 118 220 118 158Z" fill={C.brown} />
    <circle cx="156" cy="146" r="16" fill={C.orange} /><circle cx="190" cy="116" r="16" fill={C.gold} /><circle cx="236" cy="112" r="16" fill={C.white} /><circle cx="270" cy="142" r="14" fill={C.mist} /><circle cx="160" cy="188" r="15" fill={C.rust} /><circle cx="204" cy="196" r="14" fill={C.honey} opacity=".35" />
    <g transform="rotate(38 80 190)"><rect x="74" y="140" width="13" height="108" rx="6" fill={C.ink} /><rect x="70" y="128" width="21" height="22" fill={C.sand} /><path d="M69 130H92V112C92 92 80 78 80 78C80 78 69 92 69 112Z" fill={C.rust} /></g>
  </>,
  '10': <>
    <Leaf x={52} y={66} rot={-36} s={1.25} /><Leaf x={280} y={74} rot={32} s={1.1} fill={C.rust} /><Leaf x={268} y={204} rot={118} s={1.15} fill={C.white} />
    <g transform="rotate(28 160 130)"><path d="M140 118H180L172 236C171 246 149 246 148 236Z" fill={C.ink} /><rect x="132" y="102" width="56" height="20" rx="8" fill={C.orange} /><circle cx="160" cy="66" r="43" fill={C.white} /><g stroke={C.brown} strokeWidth="3.5" opacity=".55" fill="none"><path d="M120 52H200M117 66H203M120 80H200M160 23V109M142 26C132 50 132 82 142 106M178 26C188 50 188 82 178 106" /></g><rect x="154" y="142" width="12" height="24" rx="6" fill={C.gold} /></g>
    <g fill="none" stroke={C.white} strokeWidth="9" strokeLinecap="round"><path d="M98 34A64 64 0 0 0 86 88" opacity=".9" /><path d="M72 128Q86 154 104 160" /></g>
  </>,
  '11': <>
    <g transform="translate(34 6)"><path d="M88 78H196L176 156C172 176 182 204 188 232H96C102 204 112 176 108 156Z" fill={C.rust} /><g stroke={C.honey} strokeWidth="5" fill="none" strokeLinejoin="round"><path d="M92 92L108 148L124 92L142 150L160 92L176 148L192 92" /></g><path d="M108 150H176V166H108Z" fill={C.ink} /><ellipse cx="142" cy="78" rx="58" ry="17" fill={C.sand} /><ellipse cx="142" cy="78" rx="58" ry="17" fill="none" stroke={C.brown} strokeWidth="6" /></g>
    <Maraca x={60} y={84} rot={-24} a={C.honey} b={C.white} /><Maraca x={282} y={104} rot={26} a={C.gold} b={C.brown} />
    <Note x={226} y={34} s={.95} fill={C.white} /><Note x={106} y={28} s={.7} fill={C.white} />
  </>,
}
export const ClassArt = ({ id }) => <svg className="class-art" viewBox="0 0 320 260" aria-hidden="true">{classArt[id]}</svg>
