"""
=====================================================================
  Disease Prediction from Medical Data
  main.py — Complete ML Pipeline (CLI)
  Author  : AI/ML Project
  Dataset : UCI Heart Disease (Cleveland)
=====================================================================
"""

import os
import sys
import warnings
import requests
import joblib
import numpy  as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")          # non-interactive backend for saving plots
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection  import train_test_split, GridSearchCV, StratifiedKFold
from sklearn.preprocessing    import StandardScaler
from sklearn.linear_model     import LogisticRegression
from sklearn.svm              import SVC
from sklearn.ensemble         import RandomForestClassifier
from sklearn.metrics          import (accuracy_score, precision_score, recall_score,
                                      f1_score, roc_auc_score, confusion_matrix,
                                      classification_report, roc_curve)
from xgboost import XGBClassifier

warnings.filterwarnings("ignore")

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
MODEL_DIR   = os.path.join(BASE_DIR, "models")
IMAGE_DIR   = os.path.join(BASE_DIR, "images")

for d in [DATASET_DIR, MODEL_DIR, IMAGE_DIR]:
    os.makedirs(d, exist_ok=True)

CSV_PATH  = os.path.join(DATASET_DIR, "heart.csv")
MODEL_PATH = os.path.join(MODEL_DIR, "best_model.pkl")

# UCI Heart-Disease mirror (Cleveland, 303 rows, 14 cols)
DATASET_URL = (
    "https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data"
)

COLUMN_NAMES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope",
    "ca", "thal", "target"
]

# ─── Pretty printing ──────────────────────────────────────────────────────────
SEP  = "=" * 70
SEP2 = "-" * 70

def banner(text: str) -> None:
    print(f"\n{SEP}\n  {text}\n{SEP}")

# ═════════════════════════════════════════════════════════════════════════════
# 1. DOWNLOAD / LOAD DATASET
# ═════════════════════════════════════════════════════════════════════════════

def download_dataset() -> None:
    """Download the Cleveland Heart Disease CSV if not already present."""
    if os.path.exists(CSV_PATH):
        print(f"[INFO] Dataset already exists at: {CSV_PATH}")
        return

    print("[INFO] Downloading Heart Disease dataset from UCI …")
    try:
        response = requests.get(DATASET_URL, timeout=30)
        response.raise_for_status()
        with open(CSV_PATH, "w") as f:
            f.write(response.text)
        print(f"[INFO] Dataset saved to: {CSV_PATH}")
    except Exception as e:
        print(f"[WARNING] Download failed: {e}")
        print("[INFO] Generating synthetic dataset for demonstration …")
        _generate_synthetic_dataset()


def _generate_synthetic_dataset() -> None:
    """Create a realistic synthetic heart-disease dataset (fallback)."""
    rng = np.random.RandomState(42)
    n   = 303

    data = {
        "age":      rng.randint(29, 77, n),
        "sex":      rng.randint(0, 2, n),
        "cp":       rng.randint(0, 4, n),
        "trestbps": rng.randint(94, 200, n),
        "chol":     rng.randint(126, 564, n),
        "fbs":      rng.randint(0, 2, n),
        "restecg":  rng.randint(0, 3, n),
        "thalach":  rng.randint(71, 202, n),
        "exang":    rng.randint(0, 2, n),
        "oldpeak":  np.round(rng.uniform(0, 6.2, n), 1),
        "slope":    rng.randint(0, 3, n),
        "ca":       rng.choice([0, 1, 2, 3], n),
        "thal":     rng.choice([3, 6, 7], n),
    }
    # Simple rule-based target so signal exists
    df = pd.DataFrame(data)
    df["target"] = (
        (df["age"] > 55).astype(int) +
        (df["chol"] > 240).astype(int) +
        (df["trestbps"] > 140).astype(int) +
        (df["thalach"] < 140).astype(int)
    ).apply(lambda x: 1 if x >= 2 else 0)

    df.to_csv(CSV_PATH, index=False, header=False)
    print(f"[INFO] Synthetic dataset saved to: {CSV_PATH}")


def load_dataset() -> pd.DataFrame:
    """Load the CSV and apply column names."""
    download_dataset()

    # UCI file uses '?' for missing values
    df = pd.read_csv(CSV_PATH, names=COLUMN_NAMES, na_values="?")

    # Binarise target: 0 = no disease, 1 = disease
    df["target"] = df["target"].apply(lambda x: 1 if x > 0 else 0)
    return df

# ═════════════════════════════════════════════════════════════════════════════
# 2. EXPLORATORY DATA ANALYSIS
# ═════════════════════════════════════════════════════════════════════════════

def run_eda(df: pd.DataFrame) -> None:
    """Print summary statistics and save visualisation plots."""
    banner("2. EXPLORATORY DATA ANALYSIS")

    print("\n[Shape]", df.shape)
    print("\n[Data Types]\n", df.dtypes)
    print("\n[First 5 Rows]\n", df.head())
    print("\n[Statistical Summary]\n", df.describe())
    print("\n[Missing Values]\n", df.isnull().sum())

    # ── Class distribution ─────────────────────────────────────────────────
    counts = df["target"].value_counts()
    print(f"\n[Class Distribution]\n  No Disease (0): {counts.get(0,0)}\n  Disease    (1): {counts.get(1,0)}")

    # ── Correlation heatmap ────────────────────────────────────────────────
    plt.figure(figsize=(12, 9))
    corr = df.corr(numeric_only=True)
    mask = np.triu(np.ones_like(corr, dtype=bool))
    sns.heatmap(corr, mask=mask, annot=True, fmt=".2f",
                cmap="coolwarm", linewidths=0.5, square=True,
                cbar_kws={"shrink": 0.8})
    plt.title("Feature Correlation Heatmap", fontsize=16, fontweight="bold", pad=15)
    plt.tight_layout()
    _save_plot("correlation_heatmap.png")

    # ── Class distribution bar ─────────────────────────────────────────────
    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    counts.plot(kind="bar", ax=axes[0], color=["#2ecc71", "#e74c3c"],
                edgecolor="white", width=0.5)
    axes[0].set_title("Class Distribution", fontweight="bold")
    axes[0].set_xticklabels(["No Disease", "Disease"], rotation=0)
    axes[0].set_ylabel("Count")
    for p in axes[0].patches:
        axes[0].annotate(f"{int(p.get_height())}",
                         (p.get_x() + p.get_width() / 2, p.get_height()),
                         ha="center", va="bottom", fontweight="bold")
    counts.plot(kind="pie", ax=axes[1], autopct="%1.1f%%",
                colors=["#2ecc71", "#e74c3c"],
                labels=["No Disease", "Disease"], startangle=90,
                wedgeprops={"edgecolor": "white", "linewidth": 2})
    axes[1].set_title("Class Distribution (%)", fontweight="bold")
    axes[1].set_ylabel("")
    plt.suptitle("Target Variable Distribution", fontsize=14, fontweight="bold")
    plt.tight_layout()
    _save_plot("class_distribution.png")

    # ── Histograms for numeric features ───────────────────────────────────
    numeric_cols = df.select_dtypes(include=np.number).columns.tolist()
    numeric_cols = [c for c in numeric_cols if c != "target"]
    n_cols = 4
    n_rows = (len(numeric_cols) + n_cols - 1) // n_cols
    fig, axes = plt.subplots(n_rows, n_cols, figsize=(18, n_rows * 4))
    axes = axes.flatten()
    for i, col in enumerate(numeric_cols):
        axes[i].hist(df[col].dropna(), bins=25, color="#3498db",
                     edgecolor="white", alpha=0.85)
        axes[i].set_title(col, fontweight="bold")
        axes[i].set_xlabel(col)
        axes[i].set_ylabel("Frequency")
    for j in range(i + 1, len(axes)):
        axes[j].set_visible(False)
    plt.suptitle("Feature Distributions (Histograms)", fontsize=15,
                 fontweight="bold", y=1.01)
    plt.tight_layout()
    _save_plot("feature_histograms.png")

    # ── Boxplots by target ─────────────────────────────────────────────────
    fig, axes = plt.subplots(n_rows, n_cols, figsize=(18, n_rows * 4))
    axes = axes.flatten()
    for i, col in enumerate(numeric_cols):
        df.boxplot(column=col, by="target", ax=axes[i],
                   boxprops=dict(color="#2c3e50"),
                   medianprops=dict(color="#e74c3c", linewidth=2))
        axes[i].set_title(col, fontweight="bold")
        axes[i].set_xlabel("Target (0=No Disease, 1=Disease)")
    for j in range(i + 1, len(axes)):
        axes[j].set_visible(False)
    plt.suptitle("Feature Boxplots by Target Class", fontsize=15,
                 fontweight="bold")
    plt.tight_layout()
    _save_plot("feature_boxplots.png")

    print(f"\n[INFO] EDA plots saved to: {IMAGE_DIR}")

# ═════════════════════════════════════════════════════════════════════════════
# 3. DATA CLEANING & PREPROCESSING
# ═════════════════════════════════════════════════════════════════════════════

def preprocess(df: pd.DataFrame):
    """
    Clean data and return (X_train, X_test, y_train, y_test, scaler, feature_names).
    Steps: drop duplicates → impute missing → encode categoricals → scale → split.
    """
    banner("3. DATA CLEANING & PREPROCESSING")

    # ── Duplicates ─────────────────────────────────────────────────────────
    before = len(df)
    df = df.drop_duplicates()
    print(f"  Duplicates removed : {before - len(df)}")

    # ── Missing values — median imputation ─────────────────────────────────
    missing = df.isnull().sum()
    print(f"  Columns with NaN   : {missing[missing > 0].to_dict()}")
    for col in df.columns:
        if df[col].isnull().any():
            df[col] = df[col].fillna(df[col].median())
    print("  Missing values filled with column median.")

    # ── Encode object/float columns that are actually categorical ──────────
    # thal and ca come in as float from UCI; treat them as category for dummies
    cat_cols = df.select_dtypes(include=["object"]).columns.tolist()
    if cat_cols:
        df = pd.get_dummies(df, columns=cat_cols, drop_first=True)
        print(f"  One-hot encoded    : {cat_cols}")

    # ── Separate features / target ─────────────────────────────────────────
    X = df.drop("target", axis=1)
    y = df["target"]
    feature_names = X.columns.tolist()
    print(f"  Features           : {len(feature_names)}")
    print(f"  Samples            : {len(df)}")

    # ── Train / Test split (80 / 20) ──────────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"  Train size         : {X_train.shape[0]}")
    print(f"  Test  size         : {X_test.shape[0]}")

    # ── Feature scaling (StandardScaler) ──────────────────────────────────
    scaler  = StandardScaler()
    X_train = scaler.fit_transform(X_train)
    X_test  = scaler.transform(X_test)

    return X_train, X_test, y_train, y_test, scaler, feature_names

# ═════════════════════════════════════════════════════════════════════════════
# 4. MODEL TRAINING & EVALUATION
# ═════════════════════════════════════════════════════════════════════════════

def evaluate_model(name: str, model, X_test, y_test) -> dict:
    """Return a dict of evaluation metrics for a fitted model."""
    y_pred = model.predict(X_test)
    y_prob = (
        model.predict_proba(X_test)[:, 1]
        if hasattr(model, "predict_proba")
        else model.decision_function(X_test)
    )

    metrics = {
        "Model"    : name,
        "Accuracy" : round(accuracy_score (y_test, y_pred), 4),
        "Precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
        "Recall"   : round(recall_score   (y_test, y_pred, zero_division=0), 4),
        "F1 Score" : round(f1_score       (y_test, y_pred, zero_division=0), 4),
        "ROC-AUC"  : round(roc_auc_score  (y_test, y_prob), 4),
    }
    return metrics, y_pred, y_prob


def train_all_models(X_train, X_test, y_train, y_test):
    """Train four classifiers; return list of results + fitted models dict."""
    banner("4. MODEL TRAINING")

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    # ── 1. Logistic Regression ─────────────────────────────────────────────
    print("\n  [1/4] Logistic Regression …")
    lr = LogisticRegression(max_iter=1000, random_state=42)
    lr_grid = {"C": [0.01, 0.1, 1, 10], "solver": ["lbfgs", "liblinear"]}
    lr_gs   = GridSearchCV(lr, lr_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
    lr_gs.fit(X_train, y_train)
    best_lr = lr_gs.best_estimator_
    print(f"     Best params: {lr_gs.best_params_}")

    # ── 2. SVM ─────────────────────────────────────────────────────────────
    print("\n  [2/4] Support Vector Machine …")
    svm = SVC(probability=True, random_state=42)
    svm_grid = {"C": [0.1, 1, 10], "kernel": ["rbf", "linear"], "gamma": ["scale", "auto"]}
    svm_gs   = GridSearchCV(svm, svm_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
    svm_gs.fit(X_train, y_train)
    best_svm = svm_gs.best_estimator_
    print(f"     Best params: {svm_gs.best_params_}")

    # ── 3. Random Forest ───────────────────────────────────────────────────
    print("\n  [3/4] Random Forest …")
    rf = RandomForestClassifier(random_state=42)
    rf_grid = {"n_estimators": [100, 200], "max_depth": [None, 5, 10],
               "min_samples_split": [2, 5]}
    rf_gs   = GridSearchCV(rf, rf_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
    rf_gs.fit(X_train, y_train)
    best_rf = rf_gs.best_estimator_
    print(f"     Best params: {rf_gs.best_params_}")

    # ── 4. XGBoost ─────────────────────────────────────────────────────────
    print("\n  [4/4] XGBoost …")
    xgb = XGBClassifier(eval_metric="logloss", random_state=42, verbosity=0)
    xgb_grid = {"n_estimators": [100, 200], "max_depth": [3, 5],
                "learning_rate": [0.05, 0.1], "subsample": [0.8, 1.0]}
    xgb_gs   = GridSearchCV(xgb, xgb_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
    xgb_gs.fit(X_train, y_train)
    best_xgb = xgb_gs.best_estimator_
    print(f"     Best params: {xgb_gs.best_params_}")

    models = {
        "Logistic Regression" : best_lr,
        "SVM"                 : best_svm,
        "Random Forest"       : best_rf,
        "XGBoost"             : best_xgb,
    }
    return models

# ═════════════════════════════════════════════════════════════════════════════
# 5. VISUALISATIONS
# ═════════════════════════════════════════════════════════════════════════════

def _save_plot(filename: str) -> None:
    """Save current matplotlib figure and close it."""
    path = os.path.join(IMAGE_DIR, filename)
    plt.savefig(path, dpi=150, bbox_inches="tight")
    plt.close()
    print(f"  Saved: {filename}")


def plot_confusion_matrix(name: str, y_test, y_pred) -> None:
    cm = confusion_matrix(y_test, y_pred)
    fig, ax = plt.subplots(figsize=(6, 5))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues",
                xticklabels=["No Disease", "Disease"],
                yticklabels=["No Disease", "Disease"],
                linewidths=0.5, linecolor="white",
                cbar_kws={"shrink": 0.8}, ax=ax)
    ax.set_xlabel("Predicted Label", fontsize=12)
    ax.set_ylabel("True Label", fontsize=12)
    ax.set_title(f"Confusion Matrix — {name}", fontsize=14, fontweight="bold", pad=12)
    plt.tight_layout()
    safe_name = name.lower().replace(" ", "_")
    _save_plot(f"cm_{safe_name}.png")


def plot_roc_curves(models: dict, X_test, y_test) -> None:
    plt.figure(figsize=(9, 7))
    colors = ["#e74c3c", "#3498db", "#2ecc71", "#9b59b6"]
    for (name, model), color in zip(models.items(), colors):
        y_prob = (
            model.predict_proba(X_test)[:, 1]
            if hasattr(model, "predict_proba")
            else model.decision_function(X_test)
        )
        fpr, tpr, _ = roc_curve(y_test, y_prob)
        auc = roc_auc_score(y_test, y_prob)
        plt.plot(fpr, tpr, color=color, lw=2.5,
                 label=f"{name}  (AUC = {auc:.4f})")
    plt.plot([0, 1], [0, 1], "k--", lw=1.5, alpha=0.6, label="Random Classifier")
    plt.fill_between([0, 1], [0, 1], alpha=0.05, color="gray")
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel("False Positive Rate", fontsize=12)
    plt.ylabel("True Positive Rate (Recall)", fontsize=12)
    plt.title("ROC Curves — All Models", fontsize=15, fontweight="bold")
    plt.legend(loc="lower right", fontsize=11)
    plt.grid(alpha=0.3)
    plt.tight_layout()
    _save_plot("roc_curves.png")


def plot_model_comparison(results: list) -> None:
    df_res = pd.DataFrame(results).set_index("Model")
    metrics = ["Accuracy", "Precision", "Recall", "F1 Score", "ROC-AUC"]

    x     = np.arange(len(df_res))
    width = 0.15
    colors= ["#3498db", "#e74c3c", "#2ecc71", "#f39c12", "#9b59b6"]

    fig, ax = plt.subplots(figsize=(13, 7))
    for i, (metric, color) in enumerate(zip(metrics, colors)):
        bars = ax.bar(x + i * width, df_res[metric], width,
                      label=metric, color=color, alpha=0.88, edgecolor="white")
        for bar in bars:
            ax.text(bar.get_x() + bar.get_width() / 2,
                    bar.get_height() + 0.005,
                    f"{bar.get_height():.2f}",
                    ha="center", va="bottom", fontsize=7.5, fontweight="bold")

    ax.set_xlabel("Model", fontsize=12)
    ax.set_ylabel("Score", fontsize=12)
    ax.set_title("Model Performance Comparison", fontsize=15, fontweight="bold")
    ax.set_xticks(x + width * (len(metrics) - 1) / 2)
    ax.set_xticklabels(df_res.index, fontsize=11)
    ax.set_ylim(0, 1.12)
    ax.legend(fontsize=10)
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    _save_plot("model_comparison.png")


def plot_feature_importance(model, feature_names: list, model_name: str) -> None:
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
    elif hasattr(model, "coef_"):
        importances = np.abs(model.coef_[0])
    else:
        return

    indices = np.argsort(importances)[::-1]
    top_n   = min(13, len(feature_names))
    idx     = indices[:top_n]

    fig, ax = plt.subplots(figsize=(10, 6))
    palette = sns.color_palette("viridis", top_n)
    bars = ax.barh(range(top_n),
                   importances[idx][::-1],
                   color=palette[::-1], edgecolor="white", alpha=0.9)
    ax.set_yticks(range(top_n))
    ax.set_yticklabels([feature_names[i] for i in idx][::-1], fontsize=11)
    ax.set_xlabel("Importance Score", fontsize=12)
    ax.set_title(f"Feature Importances — {model_name}", fontsize=14,
                 fontweight="bold")
    ax.grid(axis="x", alpha=0.3)
    for bar in bars:
        ax.text(bar.get_width() + 0.001, bar.get_y() + bar.get_height() / 2,
                f"{bar.get_width():.4f}", va="center", fontsize=9)
    plt.tight_layout()
    _save_plot("feature_importance.png")

# ═════════════════════════════════════════════════════════════════════════════
# 6. RESULTS SUMMARY
# ═════════════════════════════════════════════════════════════════════════════

def print_results_table(results: list) -> str:
    """Pretty-print and return name of best model."""
    banner("5. MODEL EVALUATION RESULTS")
    df_res = pd.DataFrame(results)
    df_res = df_res.sort_values("ROC-AUC", ascending=False).reset_index(drop=True)

    # Print formatted table
    col_w = [22, 10, 10, 10, 10, 10]
    header = (f"{'Model':<{col_w[0]}}{'Accuracy':>{col_w[1]}}{'Precision':>{col_w[2]}}"
              f"{'Recall':>{col_w[3]}}{'F1 Score':>{col_w[4]}}{'ROC-AUC':>{col_w[5]}}")
    print(f"\n  {header}")
    print(f"  {SEP2}")
    for _, row in df_res.iterrows():
        marker = " <-- BEST" if _ == 0 else ""
        line = (f"  {row['Model']:<{col_w[0]}}{row['Accuracy']:>{col_w[1]}}"
                f"{row['Precision']:>{col_w[2]}}{row['Recall']:>{col_w[3]}}"
                f"{row['F1 Score']:>{col_w[4]}}{row['ROC-AUC']:>{col_w[5]}}{marker}")
        print(line)

    best_model_name = df_res.iloc[0]["Model"]
    print(f"\n  [BEST] {best_model_name}  (ROC-AUC = {df_res.iloc[0]['ROC-AUC']})")
    return best_model_name

# ═════════════════════════════════════════════════════════════════════════════
# 7. SAVE BEST MODEL
# ═════════════════════════════════════════════════════════════════════════════

def save_model(model, scaler, feature_names: list) -> None:
    """Save model + scaler + feature names as a single dict."""
    banner("6. SAVING BEST MODEL")
    payload = {
        "model"        : model,
        "scaler"       : scaler,
        "feature_names": feature_names,
    }
    joblib.dump(payload, MODEL_PATH)
    print(f"  Model saved to: {MODEL_PATH}")

# ═════════════════════════════════════════════════════════════════════════════
# 8. PREDICTION EXAMPLE
# ═════════════════════════════════════════════════════════════════════════════

def predict_sample(feature_names: list) -> None:
    """Load saved model and run a sample patient prediction."""
    banner("7. SAMPLE PREDICTION")

    payload = joblib.load(MODEL_PATH)
    model   = payload["model"]
    scaler  = payload["scaler"]
    fn      = payload["feature_names"]

    # Sample patient: 57-year-old male with risk factors
    sample_raw = {
        "age": 57, "sex": 1, "cp": 0, "trestbps": 150, "chol": 270,
        "fbs": 0,  "restecg": 1, "thalach": 125, "exang": 1,
        "oldpeak": 2.5, "slope": 1, "ca": 1.0, "thal": 7.0,
    }

    # Build a row aligned to feature_names (handle any extra one-hot cols)
    row = {f: 0 for f in fn}
    for k, v in sample_raw.items():
        if k in row:
            row[k] = v

    X_sample = pd.DataFrame([row])[fn]
    X_scaled  = scaler.transform(X_sample)

    prediction = model.predict(X_scaled)[0]
    probability = model.predict_proba(X_scaled)[0]

    print("\n  Patient Details:")
    for k, v in sample_raw.items():
        print(f"    {k:<12}: {v}")

    label = "[!!] DISEASE DETECTED" if prediction == 1 else "[OK] NO DISEASE"
    print(f"\n  Prediction          : {label}")
    print(f"  Probability (Disease)    : {probability[1]:.4f}  ({probability[1]*100:.1f}%)")
    print(f"  Probability (No Disease) : {probability[0]:.4f}  ({probability[0]*100:.1f}%)")

# ═════════════════════════════════════════════════════════════════════════════
# MAIN
# ═════════════════════════════════════════════════════════════════════════════

def main():
    print(f"\n{'#'*70}")
    print("   DISEASE PREDICTION FROM MEDICAL DATA — FULL ML PIPELINE")
    print(f"{'#'*70}")

    # 1. Load
    banner("1. LOADING DATASET")
    df = load_dataset()
    print(f"  Rows: {df.shape[0]}, Columns: {df.shape[1]}")

    # 2. EDA
    run_eda(df)

    # 3. Preprocess
    X_train, X_test, y_train, y_test, scaler, feature_names = preprocess(df)

    # 4. Train
    models = train_all_models(X_train, X_test, y_train, y_test)

    # 5. Evaluate
    banner("4. DETAILED EVALUATION")
    results  = []
    all_preds = {}
    for name, model in models.items():
        print(f"\n  {SEP2}\n  {name}\n  {SEP2}")
        metrics, y_pred, y_prob = evaluate_model(name, model, X_test, y_test)
        results.append(metrics)
        all_preds[name] = (y_pred, y_prob)
        print(classification_report(y_test, y_pred,
                                    target_names=["No Disease", "Disease"]))
        plot_confusion_matrix(name, y_test, y_pred)

    # 6. ROC curves + comparison chart
    plot_roc_curves(models, X_test, y_test)
    plot_model_comparison(results)

    # 7. Best model
    best_name = print_results_table(results)
    best_model = models[best_name]

    # 8. Feature importance for best model
    plot_feature_importance(best_model, feature_names, best_name)

    # 9. Save
    save_model(best_model, scaler, feature_names)

    # 10. Sample prediction
    predict_sample(feature_names)

    print(f"{'#'*70}")
    print("  PIPELINE COMPLETE  [OK]")
    print(f"  Images  : {IMAGE_DIR}")
    print(f"  Model   : {MODEL_PATH}")
    print(f"{'#'*70}\n")


if __name__ == "__main__":
    main()
