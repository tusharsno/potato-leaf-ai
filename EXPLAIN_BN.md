# প্রফেসরকে বোঝানোর গাইড

## এক লাইনে প্রজেক্ট
আলু পাতার ছবি থেকে ৩টি অবস্থা শনাক্ত করা (Early Blight, Late Blight, Healthy), দুইভাবে:
**Handcrafted features** (ফিচার আমরা ঠিক করি) বনাম **Automated features** (CNN নিজে শেখে)।

## ফলাফল (test set, ৩২৪টি ছবি)

| মডেল | Accuracy | Precision | Recall | F1 |
|---|---|---|---|---|
| Handcrafted (Random Forest) | 98.77% | 99.12% | 96.78% | 97.89% |
| Automated (ResNet18) | 97.84% | 94.40% | 97.26% | 95.71% |

Precision, Recall, F1 হলো macro average, অর্থাৎ তিন ক্লাসের সমান গুরুত্বের গড়।

## ধাপ ১: Preprocessing (`01_data_preprocessing.ipynb`)

| ধাপ | কী করা হয়েছে | কেন |
|---|---|---|
| Data collection | PlantVillage থেকে 2,152টি ছবি | পরিচিত public dataset |
| EDA | ক্লাস প্রতি সংখ্যা ও নমুনা ছবি | Healthy মাত্র 152টি, অর্থাৎ imbalance আছে |
| Cleaning | নষ্ট ও হুবহু duplicate ছবি খোঁজা (MD5) | খারাপ ডেটা বাদ দিতে (একটিও পাওয়া যায়নি) |
| Resize | Handcrafted: 128x128, CNN: 224x224 | সব ছবি একই মাপে |
| Noise removal | Gaussian blur 3x3 (handcrafted) | ছোট noise কমাতে |
| Normalization | CNN: ImageNet mean/std | ResNet18 এভাবেই pre-trained |
| Split | 70/15/15, **পাতা অনুযায়ী** | data leakage ঠেকাতে |
| Imbalance | Class weights | ছোট ক্লাসের ভুলে বেশি শাস্তি |
| Augmentation | Flip, rotate (CNN training) | overfitting কমাতে |

**সবচেয়ে গুরুত্বপূর্ণ পয়েন্ট:** ডেটাসেটে মোট 538টি আলাদা পাতার 2,152টি ছবি। একই পাতার ছবি train আর test দুই জায়গায় গেলে মডেল পাতাটা মনে রেখে ভুয়া বেশি accuracy দেখাত। তাই পাতা ধরে ভাগ করা হয়েছে।

## ধাপ ২: Handcrafted মডেল (`features.py`, `02_handcrafted_model.ipynb`)

মোট **444টি ফিচার**:

| ফিচার | সংখ্যা | সহজ ব্যাখ্যা |
|---|---|---|
| Color (HSV histogram, mean, std) | 70 | কোন রঙ কতটুকু আছে। রোগাক্রান্ত অংশ বাদামি/কালো |
| GLCM | 40 | পাশাপাশি পিক্সেলের সম্পর্ক: contrast, homogeneity ইত্যাদি |
| LBP | 10 | প্রতিটি পিক্সেলকে ৮টি প্রতিবেশীর সাথে তুলনা করে ছোট pattern |
| HOG | 324 | ছবির বিভিন্ন অংশে edge কোন দিকে, অর্থাৎ আকৃতি |

- `StandardScaler`: সব ফিচার একই স্কেলে আনে।
- তিনটি classifier: Logistic Regression, Random Forest, SVM।
- `GridSearchCV` + 5-fold cross validation দিয়ে সেরা setting বাছা হয়েছে (এখানেও পাতা অনুযায়ী fold)।
- সেরা cross validation F1 পাওয়ায় **Random Forest** নেওয়া হয়েছে। Test set শুধু শেষে ব্যবহার হয়েছে।

## ধাপ ৩: Automated মডেল (`03_automated_model.ipynb`)

- **CNN:** convolution layer নিজে ফিল্টার শেখে (edge, তারপর texture, তারপর রোগের দাগ)।
- **ResNet18:** 18 layer। "Residual connection" থাকায় গভীর network সহজে train হয়। ছোট বলে CPU-তেও চলে।
- **Transfer learning:** ImageNet-এ আগে থেকে শেখা weight ব্যবহার, কারণ আমাদের ডেটা কম।
- প্রথম দিকের layer **freeze**, শুধু শেষ block (`layer4`) আর নতুন 3-class output layer train করা হয়েছে।
- Loss: weighted Cross Entropy। Optimizer: AdamW। Epoch: 10, batch: 32।
- যে epoch-এ validation accuracy সবচেয়ে ভালো (সমান হলে loss কম), সেই মডেল রাখা হয়েছে।

## প্রফেসর যা জিজ্ঞেস করতে পারেন

**Handcrafted মডেল CNN-এর সমান বা ভালো কেন?**
পার্থক্য খুব সামান্য: 324টি test ছবির মধ্যে মাত্র ৩টি (320 বনাম 317 সঠিক)। ছবিগুলো একরঙা ব্যাকগ্রাউন্ডে তোলা, তাই রঙই খুব শক্তিশালী সূত্র (শুধু color ফিচারেই validation-এ প্রায় 95%)। ডেটাও ছোট, আর CNN আংশিক fine-tune করা। কঠিন, বাস্তব মাঠের ছবিতে CNN সাধারণত ভালো করে, তবে এই প্রজেক্টে সেটা পরীক্ষা করা হয়নি।

**Accuracy এত বেশি কেন? Overfitting না তো?**
Test ছবির পাতাগুলো training-এ ছিল না, আর train/validation curve কাছাকাছি। তবে PlantVillage নিয়ন্ত্রিত পরিবেশের ডেটা, মাঠের ছবিতে accuracy কমার সম্ভাবনা বেশি। এটা প্রজেক্টের সীমাবদ্ধতা।

**Random Forest কেন, যখন validation-এ SVM-এর accuracy বেশি?**
বাছাই করা হয়েছে 5-fold cross validation F1 দিয়ে, যা একটি মাত্র validation set-এর চেয়ে বেশি নির্ভরযোগ্য।

**শুধু accuracy যথেষ্ট নয় কেন?**
Imbalanced ডেটায় ছোট ক্লাস (Healthy) ভুল হলেও accuracy বেশি দেখাতে পারে। তাই precision, recall, F1 আর confusion matrix দেখা হয়েছে।

**Web app-এর heatmap কী?**
Class Activation Map: শেষ convolution layer-এর feature map-গুলোকে predicted class-এর weight দিয়ে যোগ করা। লাল অংশ সিদ্ধান্তে বেশি প্রভাব ফেলেছে।

**ONNX কী?**
মডেল save করার standard format। এতে web app চালাতে PyTorch বা scikit-learn লাগে না।

## ওয়েব অ্যাপ কীভাবে কাজ করে
Browser (Next.js) → `/api/predict` → Python API (FastAPI) → একই `preprocessing.py` ও `features.py` → দুই মডেল → ফলাফল।

## Demo করার ক্রম
1. **Analyze** পেজে একটা test image ক্লিক করুন, দুই মডেলের ফল দেখান।
2. **ML Pipeline** পেজে ধাপগুলো দেখান।
3. **Performance** পেজে তুলনা ও confusion matrix দেখান।
4. কোড দেখাতে চাইলে notebook 01 থেকে 04 ক্রমানুসারে।
