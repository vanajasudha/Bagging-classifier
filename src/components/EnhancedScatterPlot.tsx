"use client";
import { Scatter } from "react-chartjs-2";
import {
  Chart as ChartJS,
  PointElement,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(PointElement, LinearScale, Tooltip, Legend);

interface DataPoint {
  [key: string]: any;
}

interface EnhancedScatterPlotProps {
  data: DataPoint[];
  xFeature: string;
  yFeature: string;
  targetFeature?: string;
  predictions?: number[];
}

export default function EnhancedScatterPlot({
  data,
  xFeature,
  yFeature,
  targetFeature,
  predictions,
}: EnhancedScatterPlotProps) {
  if (!data || !xFeature || !yFeature) return null;

  // Determine if we're showing actual vs predicted
  const showComparison = targetFeature && predictions && predictions.length > 0;

  // Color schemes with high contrast
  const class0Color = "rgba(249, 115, 22, 0.7)"; // Orange
  const class1Color = "rgba(59, 130, 246, 0.7)"; // Blue
  const correctColor = "rgba(59, 130, 246, 0.8)"; // Blue
  const incorrectColor = "rgba(249, 115, 22, 0.8)"; // Orange

  let datasets: any[] = [];

  if (showComparison && targetFeature) {
    // Create separate datasets for each class and prediction accuracy
    const class0Actual: any[] = [];
    const class1Actual: any[] = [];
    const class0Predicted: any[] = [];
    const class1Predicted: any[] = [];

    data.forEach((row, idx) => {
      const actual = Number(row[targetFeature]);
      const predicted = predictions?.[idx] ?? row.prediction;
      const point = {
        x: parseFloat(row[xFeature]),
        y: parseFloat(row[yFeature]),
        actual,
        predicted,
      };

      if (actual === 0) {
        class0Actual.push(point);
      } else {
        class1Actual.push(point);
      }

      if (Number(predicted) === 0) {
        class0Predicted.push(point);
      } else {
        class1Predicted.push(point);
      }
    });

    datasets = [
      {
        label: "Class 0 (Actual)",
        data: class0Actual,
        backgroundColor: class0Color,
        borderColor: "rgba(249, 115, 22, 1)",
        borderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: "Class 1 (Actual)",
        data: class1Actual,
        backgroundColor: class1Color,
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ];
  } else {
    // Single dataset for basic visualization
    datasets = [
      {
        label: `${xFeature} vs ${yFeature}`,
        data: data.map((row: DataPoint) => ({
          x: parseFloat(row[xFeature]),
          y: parseFloat(row[yFeature]),
        })),
        backgroundColor: "rgba(59, 130, 246, 0.7)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ];
  }

  const chartData = { datasets };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 13,
            weight: 600,
          },
          color: "#374151",
        },
      },
      tooltip: {
        mode: "nearest" as const,
        backgroundColor: "rgba(17, 24, 39, 0.95)",
        titleColor: "#f9fafb",
        bodyColor: "#f9fafb",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 2,
        cornerRadius: 8,
        padding: 12,
        titleFont: {
          size: 13,
          weight: 600,
        },
        bodyFont: {
          size: 12,
        },
        callbacks: {
          label: (context: any) => {
            const point = context.raw;
            if (showComparison && point.actual !== undefined) {
              return [
                `Actual: ${point.actual}`,
                `Predicted: ${point.predicted}`,
                `${point.actual === point.predicted ? "✓ Correct" : "✗ Incorrect"}`,
              ];
            }
            return `${context.dataset.label}: (${point.x?.toFixed(2)}, ${point.y?.toFixed(2)})`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: xFeature.charAt(0).toUpperCase() + xFeature.slice(1),
          font: {
            size: 14,
            weight: 700,
          },
          color: "#1f2937",
          padding: 12,
        },
        grid: {
          color: "rgba(229, 231, 235, 0.6)",
          lineWidth: 1,
        },
        ticks: {
          color: "#6b7280",
          font: {
            size: 11,
          },
          padding: 8,
        },
        border: {
          color: "#d1d5db",
          width: 2,
        },
      },
      y: {
        title: {
          display: true,
          text: yFeature.charAt(0).toUpperCase() + yFeature.slice(1),
          font: {
            size: 14,
            weight: 700,
          },
          color: "#1f2937",
          padding: 12,
        },
        grid: {
          color: "rgba(229, 231, 235, 0.6)",
          lineWidth: 1,
        },
        ticks: {
          color: "#6b7280",
          font: {
            size: 11,
          },
          padding: 8,
        },
        border: {
          color: "#d1d5db",
          width: 2,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: "nearest" as const,
    },
    animation: {
      duration: 1200,
      easing: "easeOutQuart" as const,
    },
  };

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
            <svg
              className="w-4 h-4 text-white"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">Data Visualization</h3>
        </div>
        <div className="flex items-center gap-4">
          {showComparison && (
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="text-gray-600">Class 0</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-gray-600">Class 1</span>
              </div>
            </div>
          )}
          <div className="text-sm font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
            {data.length} points
          </div>
        </div>
      </div>
      <div className="h-[450px] bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-xl p-5 shadow-inner">
        <Scatter data={chartData} options={options} />
      </div>
    </div>
  );
}

