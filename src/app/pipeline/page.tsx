import dataset from "@ml/models/dataset.json";

const steps = [
  { title: "Data Collection", text: `PlantVillage potato leaves: ${dataset.total} images of ${dataset.leaves} different leaves in 3 classes.`, images: ["sample_images"] },
  { title: "Exploratory Data Analysis", text: `Early blight: ${dataset.classes.Early_blight}, Late blight: ${dataset.classes.Late_blight}, Healthy: ${dataset.classes.healthy}. The healthy class is much smaller.`, images: ["class_distribution"] },
  { title: "Data Cleaning", text: `Checked for broken files (${dataset.broken} found), exact duplicates (${dataset.duplicates} found) and image sizes.`, images: [] },
  { title: "Preprocessing", text: "Resize, Gaussian blur for noise removal, and colour conversion (grayscale, HSV). The CNN also uses ImageNet normalisation.", images: ["preprocessing_steps"] },
  { title: "Leaf-wise Data Split", text: `Train ${dataset.splits.train} · Validation ${dataset.splits.val} · Test ${dataset.splits.test}. Photos of one leaf never appear in two sets, which prevents data leakage.`, images: [] },
  { title: "Imbalance & Augmentation", text: "Class weights for the small class. Flips and rotations for CNN training images.", images: ["augmentation"] },
  { title: "Model 1: Handcrafted Features", text: "444 features: colour (70), texture GLCM + LBP (50), shape HOG (324). Three classifiers tuned with 5-fold cross validation.", images: ["handcrafted_features"] },
  { title: "Model 2: Automated Features", text: "ResNet18 pre-trained on ImageNet. The last block and a new output layer are trained, so the network learns leaf features itself.", images: ["cnn_training_curve"] },
  { title: "Evaluation & Deployment", text: "Accuracy, precision, recall, F1 and confusion matrix on the unseen test set. Both models are exported to ONNX and served by a Python API.", images: ["comparison"] },
];

export default function Pipeline() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">ML Pipeline</h1>
      <p className="mt-2 mb-8 text-slate-400">Every step from raw images to a working web application.</p>
      <ol className="relative space-y-6 border-l border-emerald-400/30 pl-8">
        {steps.map((s, i) => (
          <li key={s.title} className="card rise relative p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="absolute top-5 -left-[46px] grid size-7 place-items-center rounded-full bg-emerald-400 text-sm font-bold text-slate-950">{i + 1}</span>
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <p className="mt-1 text-slate-300">{s.text}</p>
            {s.images.map((name) => (
              <img key={name} src={`/plots/${name}.png`} alt={s.title} className={`mt-4 w-full rounded-xl bg-white p-2 ${name === "class_distribution" ? "max-w-lg" : ""}`} />
            ))}
          </li>
        ))}
      </ol>
    </>
  );
}
