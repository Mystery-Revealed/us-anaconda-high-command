// Schematic map of the South (not to scale). The coil around the coast and
// river tightens as Grip rises.
const P = (lon, lat) => [((lon + 107) * 11).toFixed(1), ((40.5 - lat) * 13).toFixed(1)];
const path = (pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${P(a, b).join(',')}`).join(' ');
const SOUTH = [[-106.5,32],[-103,32],[-103,36.5],[-94.6,36.5],[-89.5,36.5],[-83.7,36.6],[-80.5,37.3],[-77.5,39.3],[-76.3,38],[-76,36.9],[-75.5,35.3],[-78,33.9],[-81,32],[-81.3,30],[-80,26.8],[-81,25.2],[-82.8,28],[-84,30],[-86.5,30.4],[-89,30.2],[-90,29.1],[-93.8,29.7],[-97.2,27.8],[-97.2,26],[-99.5,27.5],[-101.5,29.8],[-103,29],[-104.7,29.6],[-106.5,31.8]];
const COAST = [[-76.3,38],[-76,36.9],[-75.5,35.3],[-78,33.9],[-81,32],[-81.3,30],[-80,26.8],[-81,25.2],[-82.8,28],[-84,30],[-86.5,30.4],[-89,30.2],[-90,29.1],[-93.8,29.7],[-97.2,27.8],[-97.2,26]];
const RIVER = [[-89.1,37],[-90,35.1],[-91.1,33.3],[-90.9,32.3],[-91.4,31.5],[-91.2,30.4],[-90.1,29.9],[-89.4,29.2]];
const PLACES = [['Richmond',-77.4,37.5],['Vicksburg',-90.9,32.3],['Atlanta',-84.4,33.7]];

export default function Visual({ meters }) {
  const grip = Math.max(0, Math.min(100, meters?.grip ?? 0));
  const riverHeld = grip >= 60;
  return (
    <svg className="visual-svg" viewBox="0 0 350 205" role="img" aria-label={`Map of the South. The Union squeeze is at ${grip} of 100. The Mississippi River is ${riverHeld ? 'mostly under Union control' : 'still contested'}.`}>
      <rect width="350" height="205" fill="#10203C" />
      <path d={`${path(SOUTH)} Z`} fill="#3D4A66" stroke="#8A97A3" />
      <path d={path(RIVER)} fill="none" stroke={riverHeld ? '#5AA7F0' : '#8A97A3'} strokeWidth={riverHeld ? 4 : 2} />
      <path d={path(COAST)} fill="none" stroke="#C9A227" strokeWidth={2 + grip / 20} strokeLinecap="round" pathLength="100" strokeDasharray={`${grip} 100`} />
      {PLACES.map(([n, lon, lat]) => {
        const [x, y] = P(lon, lat).map(Number);
        return <g key={n}><circle cx={x} cy={y} r="3" fill="#fff" /><text x={x - 6} y={y - 6} fill="#fff" fontSize="10" textAnchor="middle">{n}</text></g>;
      })}
      <text x="8" y="197" fill="#DCE4F0" fontSize="10">Gold line: blockade and squeeze ({grip})</text>
    </svg>
  );
}
