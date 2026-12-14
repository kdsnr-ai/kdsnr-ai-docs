import json
import math
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

RUN = Path(sys.argv[1])
OUT = Path(__file__).resolve().parents[1] / "assets" / "research" / "ksat-max35"
SIGMA = 2
LAST_STEP = 130
plt.rcParams.update({"font.family": "Apple SD Gothic Neo", "axes.unicode_minus": False, "font.size": 10.5})


def groups():
    rows = [json.loads(line) for line in open(RUN / "groups.jsonl", encoding="utf-8")]
    return sorted(rows, key=lambda r: r["order"])


def smoothed(values, sigma):
    out = []
    for i in range(len(values)):
        weights = [math.exp(-((j - i) / sigma) ** 2 / 2) for j in range(len(values))]
        out.append(sum(w * v for w, v in zip(weights, values)) / sum(weights))
    return out


BELOW_HALF_SIGMA = 6
EMPHASIS = "solved_question_expected_kice_rate"
PANELS = (("solved_question_expected_kice_rate", "예상 정답률", SIGMA),
          ("solved_questions_expected_below_half", "예상 정답률 50% 미만 문항 비율", BELOW_HALF_SIGMA),
          ("validity_score", "유효 문항 비율", SIGMA))


def draw(name):
    fig, axes = plt.subplots(1, len(PANELS), figsize=(13.2, 4.3), dpi=300)
    for ax, (key, title, sigma) in zip(axes, PANELS):
        points = [(r["order"], r[key] * 100) for r in groups() if r.get(key) is not None]
        line = smoothed([v for _, v in points], sigma)
        shown = [(s, v) for (s, _), v in zip(points, line) if s <= LAST_STEP]
        ax.plot([s for s, _ in shown], [v for _, v in shown], color="#c8443f" if key == EMPHASIS else "#1f3a6e", linewidth=2.0 if key == EMPHASIS else 1.5)
        if key == EMPHASIS:
            ax.set_facecolor("#fdf0ef")
        ax.set_title(title, fontsize=18, fontweight="bold", pad=12)
        ax.set_xlabel("Step", fontsize=15)
        ax.set_ylabel("%", fontsize=15)
        ax.set_xlim(0, LAST_STEP)
        ax.set_xticks(range(0, LAST_STEP + 1, 20))
        ax.set_xticks(range(0, LAST_STEP + 1, 10), minor=True)
        ax.tick_params(which="both", direction="in", top=True, right=True, width=0.8, labelsize=15.5)
        ax.tick_params(which="major", length=5)
        ax.tick_params(which="minor", length=2.5)
        ax.grid(True, linestyle="--", linewidth=0.5, color="#d0d0d0")
        for side in ax.spines.values():
            side.set_linewidth(0.8)
            side.set_color("#000000")
        print(key, [round(v, 1) for _, v in shown[::10]])
    fig.tight_layout(w_pad=2.5)
    OUT.mkdir(parents=True, exist_ok=True)
    fig.savefig(OUT / name, format="webp")


draw("difficulty-curve.webp")
