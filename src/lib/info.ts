export type Label = "Early_blight" | "Late_blight" | "healthy";

export const INFO: Record<Label, { name: string; cause: string; signs: string; advice: string; tone: string }> = {
  Early_blight: {
    name: "Early Blight",
    cause: "Fungus: Alternaria solani",
    signs: "Brown spots with ring-like (target) patterns, usually on older leaves first.",
    advice: "Remove infected leaves, rotate crops and ask a local agriculture officer about a suitable fungicide.",
    tone: "text-amber-300 bg-amber-400/10 border-amber-400/30",
  },
  Late_blight: {
    name: "Late Blight",
    cause: "Water mould: Phytophthora infestans",
    signs: "Large dark, water-soaked patches that spread quickly in cool and wet weather.",
    advice: "Act quickly: separate infected plants and consult a local agriculture officer about treatment.",
    tone: "text-rose-300 bg-rose-400/10 border-rose-400/30",
  },
  healthy: {
    name: "Healthy",
    cause: "No disease detected",
    signs: "Even green colour without disease spots.",
    advice: "Keep monitoring the crop regularly.",
    tone: "text-emerald-300 bg-emerald-400/10 border-emerald-400/30",
  },
};

export const LABELS = Object.keys(INFO) as Label[];
export const percent = (value: number, digits = 1) => `${(value * 100).toFixed(digits)}%`;
