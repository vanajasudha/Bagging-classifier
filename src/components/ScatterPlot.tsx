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

interface ScatterPlotProps {
  data: DataPoint[];
  xFeature: string;
  yFeature: string;
}

export default function ScatterPlot({
  data,
  xFeature,
  yFeature,
}: ScatterPlotProps) {
  if (!data || !xFeature || !yFeature) return null;

  const chartData = {
    datasets: [
      {
        label: `${xFeature} vs ${yFeature}`,
        data: data.map((row: DataPoint) => ({
          x: parseFloat(row[xFeature]),
          y: parseFloat(row[yFeature]),
        })),
        backgroundColor: "rgba(37, 99, 235, 0.6)",
        borderColor: "rgba(37, 99, 235, 1)",
        borderWidth: 1,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: "rgba(37, 99, 235, 0.8)",
        pointHoverBorderColor: "rgba(255, 255, 255, 1)",
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
        labels: {
          usePointStyle: true,
          padding: 16,
          font: {
            size: 12,
            weight: 500,
          },
          color: "#374151",
        },
      },
      tooltip: {
        mode: "nearest" as const,
        backgroundColor: "rgba(17, 24, 39, 0.95)",
        titleColor: "#f9fafb",
        bodyColor: "#f9fafb",
        borderColor: "rgba(37, 99, 235, 1)",
        borderWidth: 1,
        cornerRadius: 6,
        padding: 10,
        titleFont: {
          size: 12,
          weight: 600,
        },
        bodyFont: {
          size: 11,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: xFeature.charAt(0).toUpperCase() + xFeature.slice(1),
          font: {
            size: 12,
            weight: 600,
          },
          color: "#374151",
          padding: 10,
        },
        grid: {
          color: "rgba(229, 231, 235, 0.8)",
          lineWidth: 1,
        },
        ticks: {
          color: "#6b7280",
          font: {
            size: 10,
          },
          padding: 8,
        },
        border: {
          color: "#d1d5db",
        },
      },
      y: {
        title: {
          display: true,
          text: yFeature.charAt(0).toUpperCase() + yFeature.slice(1),
          font: {
            size: 12,
            weight: 600,
          },
          color: "#374151",
          padding: 10,
        },
        grid: {
          color: "rgba(229, 231, 235, 0.8)",
          lineWidth: 1,
        },
        ticks: {
          color: "#6b7280",
          font: {
            size: 10,
          },
          padding: 8,
        },
        border: {
          color: "#d1d5db",
        },
      },
    },
    interaction: {
      intersect: false,
      mode: "nearest" as const,
    },
    animation: {
      duration: 800,
      easing: "easeOutQuart" as const,
    },
  };

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center mr-3">
            <svg
              className="w-4 h-4 text-blue-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">
            Data Visualization
          </h3>
        </div>
        <div className="text-sm text-gray-500">{data.length} data points</div>
      </div>
      <div className="h-96 bg-white border border-gray-200 rounded-lg p-4">
        <Scatter data={chartData} options={options} />
      </div>
    </div>
  );
}
