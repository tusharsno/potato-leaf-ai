import cnn from "@ml/models/cnn_metrics.json";
import handcrafted from "@ml/models/handcrafted_metrics.json";
import { INFO, LABELS, percent } from "@/lib/info";

const models = [
  { title: "Handcrafted Features", data: handcrafted, text: "text-amber-300", bar: "bg-amber-400", cell: "251 191 36" },
  { title: "Automated Features (CNN)", data: cnn, text: "text-violet-300", bar: "bg-violet-400", cell: "167 139 250" },
];
const metrics = ["accuracy", "precision", "recall", "f1"] as const;

export default function Performance() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Model Performance</h1>
      <p className="mt-2 mb-8 text-slate-400">Measured on the unseen test set. Precision, recall and F1 are macro averages.</p>

      <div className="grid gap-6 md:grid-cols-2">
        {models.map((m) => (
          <div key={m.title} className="card rise p-5">
            <h2 className="font-semibold">{m.title}</h2>
            <p className="text-xs text-slate-400">{m.data.algorithm} · {m.data.features} features</p>
            <p className={`mt-3 text-5xl font-bold ${m.text}`}>{percent(m.data.accuracy, 2)}</p>
            <p className="text-sm text-slate-400">test accuracy</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 p-5">
        <h2 className="mb-4 font-semibold">Side-by-side comparison</h2>
        <div className="space-y-5">
          {metrics.map((key) => (
            <div key={key}>
              <p className="mb-2 text-sm capitalize text-slate-300">{key === "f1" ? "F1-score" : key}</p>
              {models.map((m) => (
                <div key={m.title} className="mb-1.5 flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${m.bar}`} style={{ width: percent(m.data[key]) }} /></div>
                  <span className={`w-16 text-right text-sm tabular-nums ${m.text}`}>{percent(m.data[key], 2)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {models.map((m) => (
          <div key={m.title} className="card p-5">
            <h2 className="mb-1 font-semibold">Confusion matrix</h2>
            <p className="mb-3 text-xs text-slate-400">{m.title} · rows = actual, columns = predicted</p>
            <table className="w-full border-separate border-spacing-1 text-center text-sm">
              <thead><tr><th />{LABELS.map((l) => <th key={l} className="text-xs font-medium text-slate-400">{INFO[l].name}</th>)}</tr></thead>
              <tbody>
                {m.data.confusion_matrix.map((row, i) => (
                  <tr key={i}>
                    <th className="text-left text-xs font-medium text-slate-400">{INFO[LABELS[i]].name}</th>
                    {row.map((value, j) => {
                      const share = value / row.reduce((a, b) => a + b, 0);
                      return <td key={j} className="rounded-lg py-4 font-semibold" style={{ background: `rgb(${m.cell} / ${0.06 + share * 0.6})` }}>{value}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <div className="card mt-6 overflow-x-auto p-5">
        <h2 className="mb-1 font-semibold">Handcrafted model experiments</h2>
        <p className="mb-4 text-xs text-slate-400">The final classifier is the one with the best 5-fold cross validation F1 score on the training set.</p>
        <div className="grid gap-6 md:grid-cols-2">
          <table className="h-fit w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-400"><th className="pb-2 font-medium">Classifier</th><th className="font-medium">CV F1</th><th className="font-medium">Validation acc.</th></tr></thead>
            <tbody>
              {Object.entries(handcrafted.candidates).map(([name, r]) => (
                <tr key={name} className={`border-t border-white/5 ${name === handcrafted.algorithm ? "font-semibold text-amber-300" : ""}`}>
                  <td className="py-2">{name}{name === handcrafted.algorithm && " ✓"}</td><td>{percent(r.cv_f1, 2)}</td><td>{percent(r.val_accuracy, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-400">Feature groups (SVM, validation accuracy)</p>
            <ul className="space-y-2 text-sm">
              {Object.entries(handcrafted.ablation).map(([name, v]) => <li key={name} className="flex justify-between border-b border-white/5 pb-1"><span>{name}</span><span className="text-amber-300">{percent(v, 2)}</span></li>)}
            </ul>
          </div>
        </div>
      </div>

      <p className="card mt-6 border-amber-400/30 p-4 text-sm text-amber-200">
        Note: PlantVillage photos are taken on a plain background under controlled conditions. Accuracy on real field photos is expected to be lower.
      </p>
    </>
  );
}
