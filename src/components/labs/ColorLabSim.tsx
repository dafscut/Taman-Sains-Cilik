import { CheckCircle2, Droplet, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ScienceModule } from '../../types/science';

interface ColorLabSimProps {
  module: ScienceModule;
  unlocked: boolean;
  onUnlockSticker: () => void;
  isSpeaking: boolean;
  onSpeak: (text: string, id: string) => void;
}

type PaintKey = 'merah' | 'kuning' | 'biru' | 'putih' | 'hitam';

interface PaintOption {
  key: PaintKey;
  label: string;
  hex: string;
  textDark?: boolean;
}

const PAINTS: PaintOption[] = [
  { key: 'merah', label: 'Merah', hex: '#EF4444' },
  { key: 'kuning', label: 'Kuning', hex: '#FACC15', textDark: true },
  { key: 'biru', label: 'Biru', hex: '#2563EB' },
  { key: 'putih', label: 'Putih', hex: '#FFFFFF', textDark: true },
  { key: 'hitam', label: 'Hitam', hex: '#1E293B' },
];

interface MixResult {
  hex: string;
  name: string;
  description: string;
  discoveryTag: string | null;
}

function computePaintMix(drops: Record<PaintKey, number>): MixResult {
  const { merah, kuning, biru, putih, hitam } = drops;
  const total = merah + kuning + biru + putih + hitam;

  if (total === 0) {
    return {
      hex: '#E0F2FE',
      name: 'Air Jernih',
      description: 'Gelas masih berisi air bening. Pilih warna di sebelah kanan untuk meneteskan cat!',
      discoveryTag: null,
    };
  }

  // Determine base chromatic mix in RYB painter space
  const colorTotal = merah + kuning + biru;
  let r = 240;
  let g = 248;
  let b = 255;
  let baseName = 'Air Bening';
  let desc = 'Campuran warna yang unik!';
  let discoveryTag: string | null = null;

  if (colorTotal > 0) {
    const rW = merah / colorTotal;
    const yW = kuning / colorTotal;
    const bW = biru / colorTotal;

    // RYB -> RGB perceptual paint blend
    r = Math.round(239 * rW + 250 * yW + 37 * bW + (rW > 0 && yW > 0 ? 18 : 0));
    g = Math.round(68 * rW + 204 * yW + 99 * bW + (yW > 0 && bW > 0 ? 55 : 0));
    b = Math.round(68 * rW + 21 * yW + 235 * bW);

    // Refine true green when yellow + blue dominate without red
    if (kuning > 0 && biru > 0 && merah === 0) {
      r = Math.round(34 + (yW > bW ? 40 : 0));
      g = Math.round(175 + yW * 30);
      b = Math.round(78 + bW * 60);
      baseName = yW > bW * 1.4 ? 'Hijau Muda' : bW > yW * 1.4 ? 'Hijau Toska' : 'Hijau Daun';
      desc = 'Kuning dan Biru bersatu menjadi warna Hijau seperti daun segar!';
      discoveryTag = 'hijau';
    } else if (merah > 0 && kuning > 0 && biru === 0) {
      r = 249;
      g = Math.round(115 + yW * 45);
      b = 22;
      baseName = 'Oranye Jeruk';
      desc = 'Merah dan Kuning berpadu hangat menjadi Oranye seperti buah jeruk!';
      discoveryTag = 'oranye';
    } else if (merah > 0 && biru > 0 && kuning === 0) {
      r = Math.round(126 + rW * 35);
      g = 48;
      b = Math.round(190 + bW * 35);
      baseName = 'Ungu Anggur';
      desc = 'Merah dan Biru bertemu menjadi warna Ungu seperti buah anggur!';
      discoveryTag = 'ungu';
    } else if (merah > 0 && kuning > 0 && biru > 0) {
      r = 132;
      g = 86;
      b = 54;
      baseName = 'Cokelat Tanah';
      desc = 'Tiga warna utama bercampur menjadi warna Cokelat hangat seperti tanah kebun!';
      discoveryTag = 'cokelat';
    } else if (merah > 0) {
      r = 239;
      g = 68;
      b = 68;
      baseName = 'Merah Meriah';
      desc = 'Warna Merah cerah seperti buah stroberi dan kumbang taman!';
    } else if (kuning > 0) {
      r = 250;
      g = 204;
      b = 21;
      baseName = 'Kuning Mentari';
      desc = 'Warna Kuning ceria seperti sinar matahari pagi!';
    } else if (biru > 0) {
      r = 37;
      g = 99;
      b = 235;
      baseName = 'Biru Langit';
      desc = 'Warna Biru sejuk seperti langit dan kolam air!';
    }
  } else if (putih > 0 && hitam === 0) {
    r = 255;
    g = 255;
    b = 255;
    baseName = 'Putih Susu';
    desc = 'Air berubah menjadi Putih bersih seperti awan kapas!';
  } else if (hitam > 0 && putih === 0) {
    r = 30;
    g = 41;
    b = 59;
    baseName = 'Hitam Malam';
    desc = 'Warna Hitam gelap seperti langit malam berbintang!';
  } else {
    r = 148;
    g = 163;
    b = 184;
    baseName = 'Abu-Abu Awan';
    desc = 'Putih dan Hitam bercampur menjadi warna Abu-abu!';
  }

  // Apply tint (putih) and shade (hitam)
  if (colorTotal > 0 && (putih > 0 || hitam > 0)) {
    const tintFactor = Math.min(0.65, putih * 0.18);
    const shadeFactor = Math.min(0.65, hitam * 0.18);
    r = Math.round(r + (255 - r) * tintFactor - r * shadeFactor);
    g = Math.round(g + (255 - g) * tintFactor - g * shadeFactor);
    b = Math.round(b + (255 - b) * tintFactor - b * shadeFactor);

    if (putih > hitam && merah > 0 && kuning === 0 && biru === 0) {
      baseName = 'Merah Muda';
      desc = 'Merah ditambah Putih menjadi Merah Muda yang lembut!';
      discoveryTag = 'pink';
    } else if (putih > hitam) {
      baseName = `${baseName} Pastel`;
      desc = `Tambahan warna Putih membuat ${baseName} terlihat lebih lembut dan terang!`;
    } else if (hitam > putih) {
      baseName = `${baseName} Tua`;
      desc = `Tambahan warna Hitam membuat warnanya menjadi lebih pekat dan gelap!`;
    }
  }

  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));

  return {
    hex: `rgb(${r}, ${g}, ${b})`,
    name: baseName,
    description: desc,
    discoveryTag,
  };
}

export function ColorLabSim({
  module,
  unlocked,
  onUnlockSticker,
  isSpeaking,
  onSpeak,
}: ColorLabSimProps) {
  const [drops, setDrops] = useState<Record<PaintKey, number>>({
    merah: 0,
    kuning: 0,
    biru: 0,
    putih: 0,
    hitam: 0,
  });
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [splashKey, setSplashKey] = useState(0);

  const totalDrops =
    drops.merah + drops.kuning + drops.biru + drops.putih + drops.hitam;
  const result = useMemo(() => computePaintMix(drops), [drops]);

  const handleAddDrop = (paint: PaintKey) => {
    if (totalDrops >= 10) return;
    const nextDrops = { ...drops, [paint]: drops[paint] + 1 };
    setDrops(nextDrops);
    setSplashKey((k) => k + 1);

    const nextResult = computePaintMix(nextDrops);
    if (
      nextResult.discoveryTag &&
      ['hijau', 'oranye', 'ungu'].includes(nextResult.discoveryTag)
    ) {
      setDiscovered((prev) => {
        if (prev.includes(nextResult.discoveryTag!)) return prev;
        const updated = [...prev, nextResult.discoveryTag!];
        if (updated.length >= 3) {
          onUnlockSticker();
        }
        return updated;
      });
    }
  };

  const handleReset = () => {
    setDrops({ merah: 0, kuning: 0, biru: 0, putih: 0, hitam: 0 });
  };

  const liquidHeightPct = Math.min(82, 22 + totalDrops * 6);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left/Top Zone: 65% Interactive Canvas Stage */}
      <div className="lg:col-span-7 bg-white border border-[#E2E8DF] rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[460px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#526158]">
              Meja Campur Warna · Maksimal 10 tetes
            </p>
            <h2 className="font-display text-2xl font-bold text-[#1E2923] mt-0.5">
              {result.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={totalDrops === 0}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8DF] bg-[#FAF8F2] text-sm font-semibold text-[#1E2923] hover:bg-[#F1F5EE] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Kosongkan Gelas</span>
          </button>
        </div>

        {/* Visual Glass Beaker Simulation */}
        <div className="my-6 flex flex-col items-center justify-center relative py-4">
          <div
            key={splashKey}
            className="relative w-52 h-64 sm:w-60 sm:h-72 flex items-end justify-center"
          >
            {/* Beaker SVG frame & animated liquid */}
            <svg
              viewBox="0 0 220 260"
              className="w-full h-full overflow-visible"
              aria-label={`Gelas eksperimen berisi warna ${result.name}`}
            >
              <defs>
                <clipPath id="beaker-clip">
                  <path d="M48 40 L172 40 L182 216 Q184 236 164 236 L56 236 Q36 236 38 216 Z" />
                </clipPath>
              </defs>

              {/* Soft shadow under beaker */}
              <ellipse cx="110" cy="242" rx="76" ry="10" fill="#E2E8DF" opacity="0.7" />

              {/* Glass backdrop */}
              <path
                d="M48 40 L172 40 L182 216 Q184 236 164 236 L56 236 Q36 236 38 216 Z"
                fill="#F8FAFC"
              />

              {/* Animated colored liquid */}
              <g clipPath="url(#beaker-clip)">
                <rect
                  x="25"
                  y={236 - (liquidHeightPct * 1.9)}
                  width="175"
                  height={liquidHeightPct * 1.9 + 10}
                  fill={result.hex}
                  style={{ transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
                {/* Surface highlight */}
                <ellipse
                  cx="110"
                  cy={236 - (liquidHeightPct * 1.9)}
                  rx="70"
                  ry="8"
                  fill="#FFFFFF"
                  opacity="0.28"
                  style={{ transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
                {totalDrops > 0 && (
                  <>
                    <circle
                      cx="84"
                      cy={220 - liquidHeightPct}
                      r="5"
                      fill="#FFFFFF"
                      opacity="0.45"
                      className="animate-bubble"
                    />
                    <circle
                      cx="132"
                      cy={210 - liquidHeightPct * 0.7}
                      r="3.5"
                      fill="#FFFFFF"
                      opacity="0.4"
                      className="animate-bubble"
                    />
                  </>
                )}
              </g>

              {/* Beaker rim & measurement lines */}
              <path
                d="M40 34 L180 34 L172 44 L182 216 Q184 236 164 236 L56 236 Q36 236 38 216 L48 44 Z"
                fill="none"
                stroke="#334155"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <line x1="58" y1="90" x2="72" y2="90" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
              <line x1="56" y1="135" x2="74" y2="135" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
              <line x1="54" y1="180" x2="70" y2="180" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
              {/* Glass reflection */}
              <path
                d="M58 60 L54 205"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.55"
              />
            </svg>
          </div>

          {/* Recipe Counter Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm text-[#526158]">
            {totalDrops === 0 ? (
              <span>Belum ada tetesan cat yang dimasukkan</span>
            ) : (
              PAINTS.filter((p) => drops[p.key] > 0).map((p) => (
                <span
                  key={p.key}
                  className="inline-flex items-center gap-1.5 font-medium text-[#1E2923]"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#1E2923]/20 inline-block"
                    style={{ backgroundColor: p.hex }}
                    aria-hidden="true"
                  />
                  <span className="font-mono-num font-semibold">{drops[p.key]}</span>
                  <span>{p.label}</span>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Live Discovery Explanation */}
        <div className="bg-[#F1F5EE] rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#E11D48] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm sm:text-base text-[#1E2923] leading-relaxed">
              {result.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSpeak(`${result.name}. ${result.description}`, 'warna-result')}
            aria-label="Bacakan hasil warna"
            className="w-11 h-11 rounded-xl bg-white border border-[#E2E8DF] flex items-center justify-center text-[#0284C7] hover:bg-[#FAF8F2] shrink-0 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Right/Bottom Zone: 35% Tactile Control & Story Deck */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        {/* Story Card */}
        <div className="bg-white border border-[#E2E8DF] rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <p className="text-xs font-medium text-[#526158]">{module.guideRole}</p>
              <h3 className="font-display text-lg font-bold text-[#1E2923]">
                {module.guideName}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(module.storyPrompt, 'warna-story')}
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F1F5EE] hover:bg-[#E2E8DF] text-xs font-semibold text-[#1E2923] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {isSpeaking ? (
                <VolumeX className="w-4 h-4 text-[#E11D48]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              )}
              <span>{isSpeaking ? 'Hentikan' : 'Bacakan Cerita'}</span>
            </button>
          </div>
          <p className="text-sm text-[#526158] leading-relaxed">{module.storyPrompt}</p>
        </div>

        {/* Paint Dropper Controls */}
        <div className="bg-white border border-[#E2E8DF] rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#1E2923]">
              Teteskan Cat ke Gelas
            </h3>
            <span className="font-mono-num text-xs font-semibold text-[#526158]">
              {totalDrops}/10 tetes
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PAINTS.map((paint) => (
              <button
                key={paint.key}
                type="button"
                disabled={totalDrops >= 10}
                onClick={() => handleAddDrop(paint.key)}
                className="flex items-center justify-center gap-2 min-h-[50px] px-4 py-2.5 rounded-2xl border border-[#E2E8DF] font-semibold text-sm shadow-xs hover:scale-[1.02] active:scale-[0.98] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-transform whitespace-nowrap"
                style={{
                  backgroundColor: paint.hex,
                  color: paint.textDark ? '#1E2923' : '#FFFFFF',
                }}
              >
                <Droplet className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>+ {paint.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Discovery Mission Checklist */}
        <div className="bg-white border border-[#E2E8DF] rounded-3xl p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-base font-bold text-[#1E2923]">
              Misi Penemuan Warna
            </h3>
            <span className="font-mono-num text-xs font-semibold text-[#059669]">
              {unlocked ? 'Selesai!' : `${discovered.length}/3`}
            </span>
          </div>
          <div className="space-y-2.5">
            {[
              { id: 'oranye', label: 'Buat warna Oranye (Merah + Kuning)' },
              { id: 'hijau', label: 'Buat warna Hijau Daun (Kuning + Biru)' },
              { id: 'ungu', label: 'Buat warna Ungu Anggur (Merah + Biru)' },
            ].map((mission) => {
              const done = unlocked || discovered.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    done
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FAF8F2] border-[#E2E8DF] text-[#526158]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      done ? 'text-[#059669]' : 'text-[#94A3B8]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium">{mission.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
