import { useId, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

import './bearExchange.css';

export function BearExchange() {
  const [playback, setPlayback] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const backdropId = useId();
  const notebookPawId = useId();
  const penPawId = useId();

  return (
    <figure className="mx-auto w-full max-w-[500px] min-w-0 px-4 pb-4 sm:px-6 lg:py-6">
      <svg
        key={playback}
        className="bear-exchange block h-auto w-full"
        data-paused={isPaused}
        viewBox="0 0 480 320"
        width="480"
        height="320"
        role="img"
        aria-label="Gấu nâu cam trao vở cho gấu trắng và nhận lại một chiếc bút"
      >
        <defs>
          <linearGradient id={backdropId} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor="#FFF8E7" />
            <stop offset="1" stopColor="#E8D8BE" />
          </linearGradient>
          <g id={notebookPawId}>
            <path d="M147 189c10-9 23-11 34-6l15 7c5-2 10-1 14 2 5 4 6 10 1 14s-11 5-17 3l-21-5c-11-3-19-7-24-11" />
            <path d="M206 195q-3 0-5 3m7 3q-3 0-5 3" fill="none" strokeWidth="1.3" opacity=".55" />
          </g>
          <g id={penPawId}>
            <path d="M117 203c10-6 23-4 34 4l24 14c6-4 12-4 17-1 7 1 13 5 14 11 2 8-5 14-14 15-13 1-27-3-39-6-17-4-27-12-33-21" />
            <path d="M198 226q-4 0-7 4m10 2q-4 0-7 4" fill="none" strokeWidth="1.3" opacity=".55" />
          </g>
        </defs>

        {/* Tấm nền và các điểm nhấn quanh quầy trao đổi */}
        <path
          d="M34 235C34 131 99 42 190 30c93-14 199 5 240 81 24 45 25 95 10 137-71 23-349 41-406-13Z"
          fill={`url(#${backdropId})`}
          stroke="#E4D0B5"
          strokeWidth="1.5"
        />
        <circle cx="384" cy="83" r="28" fill="#FBDEAA" opacity=".64" />
        <path
          d="M50 217c18-25 38-20 57-3 19-16 41-19 63 0 14-14 31-16 49-8 15-16 42-17 59-3 27-23 50-17 68 3 21-5 43 0 67 13l-1 31H49Z"
          fill="#D9DFCA"
          opacity=".66"
        />
        <g fill="none" stroke="#829179" strokeWidth="2.5" strokeLinecap="round">
          <path d="M67 254c-5-22-14-43-27-57m19 37c-7-9-16-13-24-14m27 19c1-8 4-14 9-19" />
          <path d="M422 251c4-24 11-41 23-55m-18 37c6-9 13-14 21-17m-23 21c-2-8-6-14-11-18" />
        </g>
        <g className="bear-exchange-glint" fill="none" stroke="#BE8658" strokeWidth="2" strokeLinecap="round">
          <path d="M230 79v18m-9-9h18m20 30v12m-6-6h12" />
          <circle cx="272" cy="77" r="2.2" fill="#BE8658" stroke="none" />
        </g>

        {/* Gấu nâu cam */}
        <g stroke="#744529" strokeWidth="2.6" strokeLinejoin="round">
          <path d="M70 263c0-60 24-96 60-96 39 0 66 40 66 96Z" fill="#CB7B48" />
          <path d="M97 261c-2-34 12-59 32-59s37 22 36 59" fill="#E9AB71" stroke="none" />
          <circle cx="86" cy="106" r="21" fill="#D18752" />
          <circle cx="162" cy="103" r="21" fill="#D18752" />
          <circle cx="86" cy="106" r="10.5" fill="#ECAE82" stroke="none" />
          <circle cx="162" cy="103" r="10.5" fill="#ECAE82" stroke="none" />
          <path
            d="M70 139c0-29 23-49 56-49 31 0 55 20 55 49 0 27-24 43-55 43-35 0-56-16-56-43Z"
            fill="#D98D54"
          />
          <path d="M93 103c8-5 17-7 27-8" fill="none" stroke="#F3B981" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="133" cy="151" rx="20" ry="14" fill="#F6C993" stroke="none" />
          <ellipse cx="98" cy="149" rx="7" ry="4" fill="#E7A681" stroke="none" />
          <ellipse cx="162" cy="149" rx="7" ry="4" fill="#E7A681" stroke="none" />
          <path d="M107 136q4-5 8 0m30 0q4-5 8 0m-25 19q5 5 10 0" fill="none" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="133" cy="149" rx="4.6" ry="3" fill="#744529" stroke="none" />
        </g>

        {/* Gấu trắng */}
        <g stroke="#706459" strokeWidth="2.6" strokeLinejoin="round">
          <path d="M285 263c0-60 26-96 64-96 37 0 62 39 62 96Z" fill="#F6EFE3" />
          <path d="M314 261c0-33 13-59 35-59s34 24 35 59" fill="#FFFBF1" stroke="none" />
          <circle cx="311" cy="101" r="21" fill="#FEF7ED" />
          <circle cx="388" cy="106" r="21" fill="#FEF7ED" />
          <circle cx="311" cy="101" r="10" fill="#EFCFC3" stroke="none" />
          <circle cx="388" cy="106" r="10" fill="#EFCFC3" stroke="none" />
          <path
            d="M294 140c0-30 23-50 55-50 34 0 58 21 58 50 0 27-23 43-58 43-32 0-55-16-55-43Z"
            fill="#FFFAF0"
          />
          <path d="M385 163q10-5 15-15" fill="none" stroke="#E8DDCF" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="341" cy="151" rx="21" ry="14" fill="#EEE5D7" stroke="none" />
          <ellipse cx="313" cy="150" rx="7" ry="4" fill="#EECFC5" stroke="none" />
          <ellipse cx="375" cy="150" rx="7" ry="4" fill="#EECFC5" stroke="none" />
          <path d="M320 136q4-5 8 0m30 0q4-5 8 0m-30 19q5 5 10 0" fill="none" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="341" cy="149" rx="4.6" ry="3" fill="#706459" stroke="none" />
        </g>

        {/* Quầy gỗ */}
        <ellipse cx="240" cy="287" rx="202" ry="13" fill="#D5BE9D" opacity=".37" />
        <rect x="67" y="249" width="346" height="36" rx="13" fill="#DCB689" stroke="#B1906F" strokeWidth="2" />
        <path d="M68 265h344" stroke="#B1906F" strokeWidth="2" />
        <path d="M88 275h88m123 0h93" stroke="#EAD0AD" strokeWidth="2" strokeLinecap="round" />
        <rect x="54" y="242" width="372" height="16" rx="8" fill="#F5DDBB" stroke="#B1906F" strokeWidth="2" />

        <g className="bear-exchange-notebook">
          <rect x="219" y="157" width="44" height="49" rx="6" fill="#6B3B2C" opacity=".15" transform="translate(2 3)" />
          <rect x="219" y="157" width="44" height="49" rx="6" fill="#F9E4BD" stroke="#854733" strokeWidth="2" />
          <path d="M225 156h33a5 5 0 0 1 5 5v36h-38a6 6 0 0 0-6 5v-40a6 6 0 0 1 6-6Z" fill="#A84D35" stroke="#854733" strokeWidth="2" />
          <path d="M228 160v35" stroke="#E0946F" strokeWidth="1.5" />
          <rect x="235" y="166" width="20" height="14" rx="3" fill="#FFF0D3" />
          <path d="M241 173h8m-13 30h20" stroke="#AC7455" strokeWidth="1.5" strokeLinecap="round" />
        </g>
        <g className="bear-exchange-pen">
          <path d="m216 231 10-5h32a5 5 0 0 1 0 10h-32Z" fill="#719785" stroke="#34594C" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="m216 231 10-5v10Z" fill="#EDE1BE" stroke="#34594C" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M252 226v10m-20-7h12" stroke="#E2ECE0" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Bàn chân trước che mép vở và thân bút để tạo tư thế cầm. */}
        <g strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#744529">
            <use className="bear-exchange-arm bear-exchange-notebook-paw" href={`#${notebookPawId}`} fill="#DD945C" />
            <use className="bear-exchange-arm bear-exchange-pen-paw" href={`#${penPawId}`} fill="#D98D54" />
          </g>
          <g stroke="#706459" transform="translate(480 0) scale(-1 1)">
            <use className="bear-exchange-arm bear-exchange-notebook-paw" href={`#${notebookPawId}`} fill="#FFFAF0" />
            <use className="bear-exchange-arm bear-exchange-pen-paw" href={`#${penPawId}`} fill="#F8F2E7" />
          </g>
        </g>
      </svg>
      <div className="flex flex-wrap justify-center gap-1 lg:justify-end motion-reduce:hidden">
        <button
          type="button"
          className="ui-text-link gap-1.5 rounded-full px-3 py-2 text-xs text-[#34624B] hover:bg-[#FFF8E7]"
          onClick={() => setIsPaused((paused) => !paused)}
          aria-label={isPaused ? 'Tiếp tục cảnh trao đổi đồ học tập' : 'Tạm dừng cảnh trao đổi đồ học tập'}
        >
          {isPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
        </button>
        <button
          type="button"
          className="ui-text-link gap-1.5 rounded-full px-3 py-2 text-xs text-[#34624B] hover:bg-[#FFF8E7]"
          onClick={() => {
            setPlayback((previous) => previous + 1);
            setIsPaused(false);
          }}
          aria-label="Phát lại cảnh trao đổi đồ học tập"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Phát lại
        </button>
      </div>
    </figure>
  );
}
