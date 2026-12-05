"use client";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Cpu, History, Loader2, RotateCcw, Sparkles, Timer, UploadCloud, Wrench } from "lucide-react";
import { INFO, LABELS, percent, type Label } from "@/lib/info";
import samples from "../../public/samples/samples.json";

type Prediction = { label: Label; confidence: number; probabilities: Record<Label, number>; timeMs: number };
type Response = { handcrafted: Prediction; cnn: Prediction; leafCoverage: number; steps: { title: string; note: string; image: string }[] };
type Past = { name: string; handcrafted: Label; cnn: Label; at: string };

const KEY = "potato-leaf-history";

export default function Analyzer() {
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [data, setData] = useState<Response | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [past, setPast] = useState<Past[]>([]);

  useEffect(() => {
    try { setPast(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* storage unavailable */ }
  }, []);

  function remember(entries: Past[]) {
    setPast(entries);
    try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch { /* storage unavailable */ }
  }

  async function analyze(file: File) {
    const id = ++latest.current;
    setError(null); setData(null); setBusy(true);
    setPreview(URL.createObjectURL(file));
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/predict", { method: "POST", body });
      const text = await response.text();
      let json;
      try { json = JSON.parse(text); } catch { throw new Error("The model API is not ready yet. Wait a few seconds and try again."); }
      if (!response.ok) throw new Error(json.detail ?? "Prediction failed.");
      if (id !== latest.current) return;
      setData(json);
      remember([{ name: file.name, handcrafted: json.handcrafted.label, cnn: json.cnn.label, at: new Date().toLocaleTimeString() }, ...past].slice(0, 6));
    } catch (e) {
      if (id === latest.current) setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      if (id === latest.current) setBusy(false);
    }
  }

  async function useSample(path: string) {
    const blob = await (await fetch(path)).blob();
    analyze(new File([blob], path.split("/").pop()!, { type: blob.type }));
  }

  const agree = data && data.handcrafted.label === data.cnn.label;
  const unsure = data && (data.cnn.confidence < 0.7 || data.handcrafted.confidence < 0.5);
  const notLeaf = data && data.leafCoverage < 0.15;
  const final = data ? INFO[data.cnn.label] : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div
          role="button" tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) analyze(f); }}
          className={`card relative grid min-h-80 cursor-pointer place-items-center overflow-hidden border-dashed p-6 text-center transition ${drag ? "border-emerald-400 bg-emerald-400/10" : "hover:border-emerald-400/50"}`}
        >
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) analyze(f); e.target.value = ""; }} />
          {preview ? (
            <div className="relative">
              <img src={preview} alt="Selected leaf" className="max-h-72 rounded-xl" />
              {busy && <div className="scan absolute inset-x-0 h-1 bg-emerald-300 shadow-[0_0_20px_6px_rgb(52_211_153/0.6)]" />}
            </div>
          ) : (
            <div>
              <UploadCloud className="mx-auto mb-3 text-emerald-300" size={46} />
              <p className="text-lg font-medium">Drop a potato leaf photo here</p>
              <p className="mt-1 text-sm text-slate-400">or click to browse · JPG, PNG, WEBP · up to 8 MB</p>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-1 flex items-center gap-2 font-semibold"><Sparkles size={17} className="text-emerald-300" /> Try a test image</h2>
          <p className="mb-4 text-sm text-slate-400">These photos were never used for training.</p>
          <div className="grid grid-cols-3 gap-3">
            {samples.map((s) => (
              <button key={s.file} onClick={() => useSample(`/samples/${s.file}`)} className="group overflow-hidden rounded-xl border border-white/10 transition hover:-translate-y-0.5 hover:border-emerald-400">
                <img src={`/samples/${s.file}`} alt={`Sample: ${s.label}`} className="aspect-square w-full object-cover" />
                <span className="block bg-white/5 py-1 text-[11px] text-slate-300">{INFO[s.label as Label].name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {busy && <p className="flex items-center justify-center gap-2 text-emerald-300"><Loader2 className="animate-spin" size={18} /> Running both models...</p>}
      {error && <p role="alert" className="card flex items-center gap-2 border-rose-400/40 p-4 text-rose-300"><AlertTriangle size={18} /> {error}</p>}

      {data && final && (
        <div className="space-y-6">
          <div className={`rise rounded-2xl border p-5 ${final.tone}`}>
            <p className="flex items-center gap-2 text-sm">
              {agree ? <><CheckCircle2 size={16} /> Both models agree</> : <><AlertTriangle size={16} /> Models disagree: showing the CNN result</>}
            </p>
            <h2 className="mt-1 text-3xl font-bold">{final.name}</h2>
            <p className="text-sm opacity-80">{final.cause}</p>
            <p className="mt-3 text-slate-200">{final.signs}</p>
            <p className="mt-1 text-slate-300"><b>Suggestion:</b> {final.advice}</p>
          </div>
          {(notLeaf || unsure) && (
            <p className="card flex items-start gap-2 border-amber-400/40 p-4 text-sm text-amber-200">
              <AlertTriangle size={18} className="shrink-0" />
              {notLeaf ? "This may not be a leaf photo. The models only know potato leaves and will always pick one of three classes." : "Low confidence. Try a clear, close-up photo of a single leaf on a plain background."}
            </p>
          )}
          <div className="grid gap-6 md:grid-cols-2">
            <ResultCard title="Handcrafted Features" subtitle="Colour + Texture + HOG → Random Forest" icon={<Wrench size={18} />} bar="from-amber-400 to-orange-500" p={data.handcrafted} />
            <ResultCard title="Automated Features" subtitle="ResNet18 CNN (transfer learning)" icon={<Cpu size={18} />} bar="from-violet-400 to-fuchsia-500" p={data.cnn} />
          </div>
          <div className="card rise p-5">
            <h3 className="mb-4 font-semibold">What happened to your image</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {data.steps.map((s, i) => (
                <figure key={s.title} className="rise" style={{ animationDelay: `${i * 90}ms` }}>
                  <img src={s.image} alt={s.title} className="aspect-square w-full rounded-xl border border-white/10 object-cover" />
                  <figcaption className="mt-2 text-sm font-medium">{i + 1}. {s.title}<span className="block text-xs font-normal text-slate-400">{s.note}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold"><History size={16} /> Recent analyses</h3>
            <button onClick={() => remember([])} className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"><RotateCcw size={12} /> Clear</button>
          </div>
          <ul className="divide-y divide-white/5 text-sm">
            {past.map((h, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="max-w-60 truncate text-slate-300">{h.name}</span>
                <span className="text-slate-400">Handcrafted: <b className="text-amber-300">{INFO[h.handcrafted].name}</b> · CNN: <b className="text-violet-300">{INFO[h.cnn].name}</b> · {h.at}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ResultCard({ title, subtitle, icon, bar, p }: { title: string; subtitle: string; icon: React.ReactNode; bar: string; p: Prediction }) {
  return (
    <div className="card rise p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-semibold">{icon} {title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        <span className="flex items-center gap-1 text-xs text-slate-400"><Timer size={12} /> {p.timeMs} ms</span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-2xl font-bold">{INFO[p.label].name}</span>
        <span className="text-2xl font-bold tabular-nums">{percent(p.confidence)}</span>
      </div>
      <div className="mt-4 space-y-3">
        {LABELS.map((l) => (
          <div key={l}>
            <div className="mb-1 flex justify-between text-xs text-slate-300"><span>{INFO[l].name}</span><span>{percent(p.probabilities[l])}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${bar}`} style={{ width: percent(p.probabilities[l]) }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
