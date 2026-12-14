import json
import re
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.stats import spearmanr

TOKENS = Path(sys.argv[1])
RATES = Path(sys.argv[2])
OUT = Path(__file__).resolve().parents[1] / "assets" / "research" / "ksat-max35"
plt.rcParams.update({"font.family": "Apple SD Gothic Neo", "axes.unicode_minus": False, "font.size": 12.5})

FIRST_EXAM_YEAR = 2021
solved = [r for r in map(json.loads, open(TOKENS, encoding="utf-8"))
          if r["source"] == "평가원" and int(re.search(r"고3_(\d{4})", r["question_id"]).group(1)) >= FIRST_EXAM_YEAR]
rows = [r for r in map(json.loads, open(RATES, encoding="utf-8"))
        if r["organization"] == "평가원" and int(re.search(r"고3_(\d{4})", r["question_id"]).group(1)) >= FIRST_EXAM_YEAR]
actual = np.array([r["kice_rate"] * 100 for r in rows])


def panel(ax, values, ylabel, diagonal, color="#1876ed", actual=actual):
    r = float(np.corrcoef(actual, values)[0, 1])
    if diagonal:
        ax.plot([0, 100], [0, 100], color="#b0b8c1", linewidth=1.2, linestyle="--")
        ax.set_ylim(0, 100)
    ax.scatter(actual, values, s=16, color=color, alpha=0.55, linewidths=0)
    ax.set_xlim(0, 100)
    ax.set_xlabel("실제 정답률 (%)")
    ax.set_ylabel(ylabel)
    ax.text(0.97, 0.06 if diagonal else 0.95, f"r = {r:.2f}", transform=ax.transAxes, ha="right", va="bottom" if diagonal else "top",
            fontsize=14, fontweight="bold", color="#191f28")
    ax.grid(True, linestyle=":", color="#dde1e6")
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    return r


def gemini_rates():
    by_question = {}
    for r in map(json.loads, open(sys.argv[3], encoding="utf-8")):
        if r["predicted_rate_percent"] is not None:
            by_question.setdefault(r["question_id"], {})[r["run"]] = r["predicted_rate_percent"]
    return np.array([sum(by_question[r["question_id"]].values()) / len(by_question[r["question_id"]]) for r in rows])


fig, ax = plt.subplots(figsize=(6.2, 5.44), dpi=200)
for low, high in ((90, 101), (80, 90), (70, 80), (60, 70), (50, 60), (40, 50), (0, 40)):
    band = [r["thinking_mean"] for r in solved if low <= r["correct_rate"] * 100 < high]
    print(low, high, len(band), round(sum(band) / len(band)))
print("token-scatter.webp", len(solved), round(panel(ax, np.array([r["thinking_mean"] for r in solved]), "사고 토큰 수", False,
                                                     actual=np.array([r["correct_rate"] * 100 for r in solved])), 3))
fig.tight_layout()
fig.savefig(OUT / "token-scatter.webp", format="webp")

model, direct = np.array([r["expected_kice_rate"] * 100 for r in rows]), gemini_rates()
fig, axes = plt.subplots(1, 2, figsize=(11.4, 4.9), dpi=200)
for ax, values, title, color in ((axes[0], model, "정답률 예측 모델", "#1876ed"), (axes[1], direct, "범용 LLM", "#f08c00")):
    r = panel(ax, values, "예상 정답률 (%)", True, color)
    ax.set_title(title, fontsize=14, fontweight="bold", pad=10)
    print(title, len(values), "r", round(r, 3), "spearman", round(float(spearmanr(actual, values)[0]), 3), "평균 오차", round(float(np.abs(values - actual).mean()), 1), "평균 차이", round(float((values - actual).mean()), 1), "예상 평균", round(float(values.mean()), 1), "실제 평균", round(float(actual.mean()), 1),
          "실제 50% 미만 문항", int((actual < 50).sum()), "실제 평균", round(float(actual[actual < 50].mean()), 1), "예상 평균", round(float(values[actual < 50].mean()), 1))
fig.tight_layout(w_pad=3)
fig.savefig(OUT / "rate-scatter.webp", format="webp")
