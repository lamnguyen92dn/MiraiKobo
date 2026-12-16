import { useEffect, useRef } from "react";
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  ScatterController,
  Tooltip,
} from "chart.js";

// Tree-shakable Chart.js registration (ADR 0018)
Chart.register(
  BarController,
  DoughnutController,
  LineController,
  ScatterController,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

export const CHART_COLORS = {
  primary: "#133e96",
  primaryMid: "#3b66c4",
  primarySoft: "#93b4f6",
  primaryTint: "rgba(19, 62, 150, 0.10)",
  success: "#15803d",
  successSoft: "#86efac",
  warning: "#d97706",
  warningSoft: "#fcd34d",
  error: "#dc2626",
  muted: "#94a3b8",
  slate: "#cbd5e1",
  grid: "#e2e6ed",
  tick: "#556275",
  strong: "#0c1220",
  surface: "#ffffff",
};

const FONT_FAMILY = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';
const VI_NUM = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export function fmtVi(n) {
  return typeof n === "number" && Number.isFinite(n) ? VI_NUM.format(n) : String(n ?? "");
}

function baseTooltip(labelFormatter) {
  return {
    backgroundColor: CHART_COLORS.strong,
    titleColor: "#ffffff",
    bodyColor: "#e2e8f0",
    padding: { x: 10, y: 8 },
    cornerRadius: 6,
    displayColors: true,
    boxPadding: 4,
    titleFont: { family: FONT_FAMILY, size: 12, weight: "600" },
    bodyFont: { family: FONT_FAMILY, size: 12, weight: "400" },
    callbacks: labelFormatter ? { label: labelFormatter } : undefined,
  };
}

/**
 * Low-level safe Chart.js canvas wrapper.
 * - Always lives in a `relative` container with explicit height + `maintainAspectRatio: false`.
 * - Strictly calls `chart.destroy()` on unmount / config change (React 19 StrictMode safe).
 */
export function ChartCanvas({
  type,
  data,
  options,
  plugins = [],
  height = 220,
  ariaLabel,
  className = "",
}) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const mergedOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: prefersReduced ? false : { duration: 280, easing: "easeOutQuart" },
      ...options,
    };

    const instance = new Chart(el, {
      type,
      data,
      options: mergedOptions,
      plugins,
    });
    chartRef.current = instance;

    return () => {
      instance.destroy();
      if (chartRef.current === instance) {
        chartRef.current = null;
      }
    };
  }, [type, data, options, plugins]);

  return (
    <div
      className={`relative w-full min-w-0 ${className}`}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
    >
      <canvas ref={canvasRef} role="img" aria-label={ariaLabel || "Biểu đồ dữ liệu"} />
    </div>
  );
}

/**
 * Vertical Bar Chart (supports single or multi-dataset comparison, optional unit & overlay series).
 */
export function BarChart({
  labels,
  datasets,
  values,
  colors,
  unit = "",
  height = 200,
  yMax,
  yStep,
  showLegend = false,
  stacked = false,
  ariaLabel,
  tooltipLabel,
}) {
  const finalDatasets = datasets || [
    {
      label: ariaLabel || "Giá trị",
      data: values || [],
      backgroundColor: colors || CHART_COLORS.primary,
      borderRadius: 4,
      borderSkipped: false,
      maxBarThickness: 32,
    },
  ];

  const data = { labels, datasets: finalDatasets };
  const options = {
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        display: showLegend,
        position: "top",
        align: "end",
        labels: {
          usePointStyle: true,
          pointStyle: "rectRounded",
          boxWidth: 10,
          boxHeight: 10,
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
        },
      },
      tooltip: baseTooltip(
        tooltipLabel ||
          ((ctx) => {
            const v = ctx.parsed.y;
            if (v === null || v === undefined) return "";
            const prefix = ctx.dataset.label ? `${ctx.dataset.label}: ` : "";
            return `${prefix}${fmtVi(v)}${unit ? ` ${unit}` : ""}`;
          })
      ),
    },
    scales: {
      x: {
        stacked,
        grid: { display: false },
        border: { color: CHART_COLORS.grid },
        ticks: {
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
          maxRotation: 0,
          autoSkip: true,
        },
      },
      y: {
        stacked,
        beginAtZero: true,
        suggestedMax: yMax,
        border: { display: false },
        grid: { color: CHART_COLORS.grid },
        ticks: {
          stepSize: yStep,
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
          callback: (v) => `${fmtVi(Number(v))}${unit === "%" ? "%" : ""}`,
        },
      },
    },
  };

  return <ChartCanvas type="bar" data={data} options={options} height={height} ariaLabel={ariaLabel} />;
}

/**
 * Horizontal Bar Chart (ideal for category shares, KNL breakdown, and side-by-side comparisons).
 */
export function HorizontalBarChart({
  labels,
  datasets,
  values,
  colors,
  unit = "%",
  xMax,
  height,
  showLegend = false,
  ariaLabel,
  tooltipLabel,
}) {
  const computedHeight =
    height || Math.max(150, (labels?.length || 4) * (datasets && datasets.length > 1 ? 42 : 34) + 28);

  const finalDatasets = datasets || [
    {
      label: ariaLabel || "Tỉ lệ",
      data: values || [],
      backgroundColor: colors || CHART_COLORS.primary,
      borderRadius: 4,
      borderSkipped: false,
      barThickness: 12,
    },
  ];

  const data = { labels, datasets: finalDatasets };
  const options = {
    indexAxis: "y",
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        display: showLegend,
        position: "top",
        align: "end",
        labels: {
          usePointStyle: true,
          pointStyle: "rectRounded",
          boxWidth: 10,
          boxHeight: 10,
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
        },
      },
      tooltip: baseTooltip(
        tooltipLabel ||
          ((ctx) => {
            const v = ctx.parsed.x;
            if (v === null || v === undefined) return "";
            const prefix = ctx.dataset.label ? `${ctx.dataset.label}: ` : "";
            return `${prefix}${fmtVi(v)}${unit ? (unit === "%" ? "%" : ` ${unit}`) : ""}`;
          })
      ),
    },
    scales: {
      x: {
        beginAtZero: true,
        max: xMax,
        border: { display: false },
        grid: { color: CHART_COLORS.grid },
        ticks: {
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
          callback: (v) => `${fmtVi(Number(v))}${unit === "%" ? "%" : ""}`,
        },
      },
      y: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: CHART_COLORS.strong,
          font: { family: FONT_FAMILY, size: 12, weight: "500" },
        },
      },
    },
  };

  return (
    <ChartCanvas
      type="bar"
      data={data}
      options={options}
      height={computedHeight}
      ariaLabel={ariaLabel}
    />
  );
}

/**
 * Doughnut Chart with optional centered KPI text overlay.
 */
export function DoughnutChart({
  labels,
  values,
  colors,
  size = 144,
  cutout = "72%",
  centerValue,
  centerSub,
  unit = "",
  ariaLabel,
}) {
  const total = (values || []).reduce((a, b) => a + b, 0);
  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderColor: CHART_COLORS.surface,
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  };

  const options = {
    cutout,
    plugins: {
      legend: { display: false },
      tooltip: baseTooltip((ctx) => {
        const v = Number(ctx.parsed || 0);
        const pct = total ? ((v / total) * 100).toFixed(1).replace(".", ",") : "0";
        return `${ctx.label}: ${fmtVi(v)}${unit ? ` ${unit}` : ""} (${pct}%)`;
      }),
    },
  };

  return (
    <div className="relative flex-none" style={{ width: `${size}px`, height: `${size}px` }}>
      <ChartCanvas type="doughnut" data={data} options={options} height={size} ariaLabel={ariaLabel} />
      {centerValue !== undefined ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-tight">
          <b className="text-lg font-semibold text-strong tabular-nums">{centerValue}</b>
          {centerSub ? <span className="text-xs text-muted tabular-nums">{centerSub}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Line / Area Trend Chart (for time-series progress, comparisons across weeks/months).
 */
export function LineChart({
  labels,
  datasets,
  values,
  unit = "%",
  yMax = 100,
  height = 210,
  showLegend = false,
  ariaLabel,
  tooltipLabel,
}) {
  const finalDatasets = datasets || [
    {
      label: ariaLabel || "Tiến độ",
      data: values || [],
      borderColor: CHART_COLORS.primary,
      backgroundColor: CHART_COLORS.primaryTint,
      borderWidth: 2.5,
      fill: true,
      tension: 0.25,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBackgroundColor: CHART_COLORS.primary,
      pointBorderColor: CHART_COLORS.surface,
      pointBorderWidth: 2,
    },
  ];

  const data = { labels, datasets: finalDatasets };
  const options = {
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        display: showLegend,
        position: "top",
        align: "end",
        labels: {
          usePointStyle: true,
          boxWidth: 10,
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
        },
      },
      tooltip: baseTooltip(
        tooltipLabel ||
          ((ctx) => {
            const v = ctx.parsed.y;
            if (v === null || v === undefined) return "";
            const prefix = ctx.dataset.label ? `${ctx.dataset.label}: ` : "";
            return `${prefix}${fmtVi(v)}${unit ? (unit === "%" ? "%" : ` ${unit}`) : ""}`;
          })
      ),
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: CHART_COLORS.grid },
        ticks: {
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        max: yMax,
        border: { display: false },
        grid: { color: CHART_COLORS.grid },
        ticks: {
          stepSize: yMax === 100 ? 25 : undefined,
          color: CHART_COLORS.tick,
          font: { family: FONT_FAMILY, size: 12 },
          callback: (v) => `${fmtVi(Number(v))}${unit === "%" ? "%" : ""}`,
        },
      },
    },
  };

  return <ChartCanvas type="line" data={data} options={options} height={height} ariaLabel={ariaLabel} />;
}
