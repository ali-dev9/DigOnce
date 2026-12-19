import { motion, useReducedMotion } from 'motion/react';
import { segments } from './domain';

const lane = 'M133 192H509';
const main = 'M62 264H625';

export function WardMap({ selected, revision, onSelect }: {
  selected: string;
  revision: number;
  onSelect: (value: string) => void;
}) {
  const reducedMotion = useReducedMotion();
  return <div className="ward-map">
    <svg className="map-drawing" viewBox="0 30 680 300" role="img" aria-label="Fictional Market Ward. Market Service Lane links Water Tank and Market Gate and runs north of Main Road.">
      <rect width="680" height="355" fill="#edece3" />
      <g fill="#e5e8d9">
        <path d="M12 34H168V114H12ZM555 30H680V145H555ZM459 286H680V355H459Z"/>
        <path d="M0 283H98V355H0ZM231 69H304V110H231Z"/>
      </g>
      <g fill="#e2ded2" stroke="#d8d3c5">
        <path d="M198 46h30v67h-30z M331 45h77v47h-77z M423 45h81v47h-81z M325 112h62v35h-62z M401 112h46v35h-46z M460 111h67v36h-67z"/>
        <path d="M32 137h68v35H32z M24 205h77v39H24z M159 214h62v29h-62z M239 211h65v32h-65z M327 215h81v28h-81z M432 212h58v29h-58z M539 206h87v37h-87z"/>
        <path d="M119 288h70v52h-70z M218 286h72v42h-72z M320 286h89v55h-89z M563 157h77v29h-77z"/>
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-10 122H176V33M176 122H314V25M314 122V261M109 355V123M522 29V355M646 148H524M419 264V355" stroke="#faf8f0" strokeWidth="12"/>
        <path d="M0 264H680" stroke="#fffdf6" strokeWidth="28"/>
        <path d={lane} stroke="#fffdf7" strokeWidth="24"/>
        <path d={main} stroke="#687267" strokeWidth="3" strokeDasharray="8 7"/>
        <motion.path key={selected + revision} d={selected === 'main-road' ? main : lane} stroke="#28675f" strokeWidth="7"
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0.45 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.32, ease: 'easeOut' }} />
      </g>
      <g className="diagram-labels" fill="#283730" textAnchor="middle">
        <rect x="198" y="140" width="250" height="30" rx="4" fill="#fdfcf5" stroke="#d8ded0"/>
        <text className="diagram-road-name" x="323" y="155" dominantBaseline="central">Market Service Lane</text>
        <rect x="250" y="249" width="140" height="30" rx="4" fill="#fdfcf5" stroke="#d8d6ca"/>
        <text className="diagram-road-name" x="320" y="264" dominantBaseline="central">Main Road</text>
        <g fill="#28675f" stroke="#fffdf6" strokeWidth="3"><circle cx="133" cy="192" r="7"/><circle cx="509" cy="192" r="7"/></g>
        <text className="diagram-landmark" x="133" y="178">Water Tank</text>
        <text className="diagram-landmark" x="509" y="178">Market Gate</text>
        <text className="diagram-landmark" x="100" y="298">Clinic Junction</text>
        <text className="diagram-landmark" x="594" y="298">Bus Stop</text>
        <text className="diagram-context" x="85" y="88" fontSize="13" fill="#56634f">Ward Park</text>
        <text className="diagram-context" x="610" y="100" fontSize="13" fill="#56634f">Market Square</text>
      </g>
      <g className="diagram-context" transform="translate(647 51)" fill="#455b50" textAnchor="middle">
        <text fontSize="10" fontWeight="700">N</text><path d="m0 7-4 12 4-2 4 2Z" />
      </g>
    </svg>
    <div className="map-legend" aria-label="Select a street segment">
      {segments.map((segment) => <button key={segment.id} type="button" aria-pressed={selected === segment.id}
        onClick={() => onSelect(segment.id)}><span className={selected === segment.id ? 'legend-line selected' : 'legend-line'} />{segment.name}</button>)}
    </div>
  </div>;
}

