# Potato Leaf AI: Handcrafted vs Automated Features

## Run

Requirements (install once): **Node.js 20.9+**, **pnpm**, **Python 3.10+** (on Windows tick "Add python.exe to PATH").

```
pnpm dev
```

Then open http://localhost:3000

On Ubuntu/Debian/Mint also install once: `sudo apt install python3-venv`

On Linux (Ubuntu / Pop!_OS), if pnpm or the Python venv module is missing:

```
sudo apt install python3-venv
sudo npm install -g pnpm@10
```

The first run installs all packages automatically (needs internet, a few minutes).
Later runs start directly. The trained models are already included.

## Folders

| Path | What it is |
|---|---|
| `ml/01_data_preprocessing.ipynb` | Download, EDA, cleaning, preprocessing, split |
| `ml/02_handcrafted_model.ipynb` | Model 1: colour, texture, shape features |
| `ml/03_automated_model.ipynb` | Model 2: ResNet18 transfer learning |
| `ml/04_model_comparison.ipynb` | Comparison of both models |
| `ml/preprocessing.py`, `ml/features.py` | Shared by training and the web app |
| `ml/models/` | Trained models (ONNX) and results |
| `backend/main.py` | Python prediction API (FastAPI) |
| `src/` | Web app (Next.js, TypeScript, Tailwind CSS) |
| `EXPLAIN_BN.md` | Bangla guide for explaining the project |

## Retrain (optional)

The notebooks already contain their outputs. To run them again (needs git and internet):

```
cd ml
python -m venv .venv-train
.venv-train\Scripts\activate        (Linux/Mac: source .venv-train/bin/activate)
pip install -r requirements.txt
jupyter notebook
```

Run notebooks 01 to 04 in order.

## Dataset

PlantVillage (potato classes): https://github.com/spMohanty/PlantVillage-Dataset

No database is needed. Recent analyses are kept in the browser.
