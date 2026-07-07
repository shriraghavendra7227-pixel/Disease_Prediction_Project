# 🫀 Disease Prediction from Medical Data

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
  <img src="https://img.shields.io/badge/scikit--learn-1.5-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white"/>
  <img src="https://img.shields.io/badge/XGBoost-2.0-EF4035?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/Streamlit-1.35-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge"/>
</p>

> An end-to-end Machine Learning project that predicts whether a patient has **heart disease** based on structured clinical data. Four classification algorithms are compared, the best model is saved, and a **Streamlit web app** allows real-time predictions.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Dataset Description](#-dataset-description)
- [Algorithms Used](#-algorithms-used)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [How to Run](#-how-to-run)
- [Results](#-results)
- [Streamlit Web App](#-streamlit-web-app)
- [Future Improvements](#-future-improvements)

---

## 🎯 Project Overview

This project implements a **complete Machine Learning pipeline** for binary disease prediction:

| Step | Description |
|------|-------------|
| Data Collection | UCI Heart Disease (Cleveland) dataset — 303 patients, 13 clinical features |
| EDA | Correlation heatmap, class distribution, histograms, boxplots |
| Preprocessing | Median imputation, duplicate removal, StandardScaler, 80/20 stratified split |
| Modelling | 4 classifiers with GridSearchCV hyperparameter tuning |
| Evaluation | Accuracy, Precision, Recall, F1, ROC-AUC, Confusion Matrix |
| Deployment | Streamlit web interface for real-time patient predictions |

---

## 📊 Dataset Description

**Source:** [UCI Machine Learning Repository — Heart Disease](https://archive.ics.uci.edu/ml/datasets/heart+disease)

| Feature | Description | Type |
|---------|-------------|------|
| `age` | Age in years | Numeric |
| `sex` | Sex (1=male, 0=female) | Binary |
| `cp` | Chest pain type (0–3) | Categorical |
| `trestbps` | Resting blood pressure (mmHg) | Numeric |
| `chol` | Serum cholesterol (mg/dL) | Numeric |
| `fbs` | Fasting blood sugar > 120 mg/dL | Binary |
| `restecg` | Resting ECG results (0–2) | Categorical |
| `thalach` | Max heart rate achieved | Numeric |
| `exang` | Exercise-induced angina | Binary |
| `oldpeak` | ST depression induced by exercise | Numeric |
| `slope` | Slope of peak exercise ST segment | Categorical |
| `ca` | Major vessels coloured by fluoroscopy | Numeric |
| `thal` | Thalassemia type | Categorical |
| `target` | **0 = No Disease, 1 = Disease** | **Binary** |

---

## 🤖 Algorithms Used

| # | Model | Tuned Parameters |
|---|-------|-----------------|
| 1 | **Logistic Regression** | C, solver |
| 2 | **Support Vector Machine** | C, kernel, gamma |
| 3 | **Random Forest** | n_estimators, max_depth, min_samples_split |
| 4 | **XGBoost** | n_estimators, max_depth, learning_rate, subsample |

All models are tuned using **5-fold Stratified Cross-Validation** and `GridSearchCV` optimising **ROC-AUC**.

---

## 📁 Project Structure

```
Disease_Prediction_Project/
│
├── dataset/
│   └── heart.csv                   ← UCI Heart Disease data (auto-downloaded)
│
├── notebooks/
│   └── Disease_Prediction.ipynb    ← Full Jupyter Notebook
│
├── models/
│   └── best_model.pkl              ← Best trained model (joblib)
│
├── images/                         ← Auto-generated plots
│   ├── correlation_heatmap.png
│   ├── class_distribution.png
│   ├── feature_histograms.png
│   ├── feature_boxplots.png
│   ├── roc_curves.png
│   ├── model_comparison.png
│   ├── feature_importance.png
│   └── cm_*.png                    ← Confusion matrices per model
│
├── app/
│   └── streamlit_app.py            ← Streamlit web application
│
├── main.py                         ← CLI: full training pipeline
├── requirements.txt
└── README.md
```

---

## ⚙️ Installation

### 1. Clone / navigate to the project directory

```bash
cd Disease_Prediction_Project
```

### 2. Create a virtual environment (recommended)

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

---

## 🚀 How to Run

### Option A — CLI Pipeline (trains all models, saves plots & model)

```bash
python main.py
```

This will:
- Auto-download the dataset if not present
- Run EDA and save plots to `images/`
- Train 4 models with hyperparameter tuning
- Print evaluation metrics
- Save the best model to `models/best_model.pkl`
- Run a sample patient prediction

### Option B — Jupyter Notebook

```bash
jupyter notebook notebooks/Disease_Prediction.ipynb
```
*(or open directly in VS Code or Google Colab)*

### Option C — Streamlit Web App

> **Run `python main.py` first** to train the model, then:

```bash
streamlit run app/streamlit_app.py
```

Open [http://localhost:8501](http://localhost:8501) in your browser.

---

## 📈 Results

> Typical results on the Cleveland Heart Disease dataset (may vary slightly):

| Model | Accuracy | Precision | Recall | F1 Score | ROC-AUC |
|-------|----------|-----------|--------|----------|---------|
| Logistic Regression | ~0.87 | ~0.87 | ~0.91 | ~0.89 | ~0.93 |
| SVM | ~0.87 | ~0.87 | ~0.91 | ~0.89 | ~0.92 |
| Random Forest | ~0.89 | ~0.89 | ~0.91 | ~0.90 | ~0.95 |
| **XGBoost** | **~0.90** | **~0.90** | **~0.91** | **~0.91** | **~0.96** |

🏆 **XGBoost** consistently achieves the highest ROC-AUC on this dataset.

---

## 🌐 Streamlit Web App

The web app provides:
- Interactive sidebar sliders/selectors for all 13 clinical features
- Colour-coded prediction result (🔴 High Risk / 🟢 Low Risk)
- Disease probability percentage + visual bar gauge
- Risk level classification (Low / Moderate / High)
- Patient summary table
- Embedded training visualisations (ROC curves, feature importance, etc.)

---

## 🔮 Future Improvements

- [ ] Add SHAP explainability plots for individual predictions
- [ ] Integrate more datasets (Diabetes, Breast Cancer) with a dataset selector
- [ ] Deploy to Streamlit Cloud or Hugging Face Spaces
- [ ] Add LIME for local model interpretability
- [ ] Build a REST API with FastAPI for programmatic access
- [ ] Add confidence intervals using bootstrap resampling
- [ ] Implement automated ML (AutoML) comparison with TPOT or AutoSklearn
- [ ] Add patient history tracking and longitudinal risk monitoring

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

## 🙏 Acknowledgements

- **UCI Machine Learning Repository** — Heart Disease dataset
- **scikit-learn, XGBoost, Streamlit** — amazing open-source libraries
- **Cleveland Clinic Foundation** — original data collection
