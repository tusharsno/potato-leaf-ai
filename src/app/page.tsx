import Analyzer from "@/components/Analyzer";

export default function Home() {
  return (
    <>
      <section className="rise mb-8 text-center">
        <p className="mx-auto mb-4 w-fit rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">Two models · One photo · Side by side</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Detect potato leaf disease <span className="bg-gradient-to-r from-emerald-300 to-violet-300 bg-clip-text text-transparent">with AI</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-400">Upload a leaf photo and compare a handcrafted-feature model with a deep learning model that learns its own features.</p>
      </section>
      <Analyzer />
    </>
  );
}
