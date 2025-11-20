"use client";
import React, { useState, useEffect } from "react";

interface DataPoint {
  id: string;
  value: number;
  color: string;
}

export default function VisualBaggingDemo() {
  const [step, setStep] = useState(0);
  const [animationRunning, setAnimationRunning] = useState(false);
  
  // Original dataset
  const originalData: DataPoint[] = [
    { id: "A", value: 1, color: "bg-blue-500" },
    { id: "B", value: 2, color: "bg-blue-500" },
    { id: "C", value: 3, color: "bg-blue-500" },
    { id: "D", value: 4, color: "bg-blue-500" },
    { id: "E", value: 5, color: "bg-blue-500" },
    { id: "F", value: 6, color: "bg-blue-500" },
  ];

  // Bootstrap samples
  const bootstrapSamples = [
    ["A", "C", "C", "F", "A", "E"],
    ["B", "D", "F", "F", "B", "C"],
    ["E", "A", "D", "C", "E", "F"],
  ];

  const modelColors = ["bg-red-500", "bg-purple-500", "bg-orange-500"];
  
  const steps = [
    {
      title: "Original Dataset",
      description: "We start with our training data",
      data: originalData,
      highlight: null,
    },
    {
      title: "Bootstrap Sampling",
      description: "Create 3 random samples with replacement",
      data: null,
      highlight: "sampling",
    },
    {
      title: "Train 3 Models",
      description: "Each model learns from different data",
      data: null,
      highlight: "models",
    },
    {
      title: "Voting",
      description: "Models vote to make final prediction",
      data: null,
      highlight: "voting",
    },
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setAnimationRunning(true);
      setTimeout(() => {
        setStep(step + 1);
        setAnimationRunning(false);
      }, 300);
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setAnimationRunning(true);
      setTimeout(() => {
        setStep(step - 1);
        setAnimationRunning(false);
      }, 300);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="flex justify-center items-center h-64">
            <div className="flex gap-3 flex-wrap justify-center">
              {originalData.map((item) => (
                <div
                  key={item.id}
                  className={`${item.color} w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg transform transition-all duration-500`}
                >
                  {item.id}
                </div>
              ))}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6 h-64 overflow-y-auto">
            <div className="text-center mb-4">
              <div className="inline-block bg-blue-100 px-4 py-2 rounded-lg">
                <span className="text-blue-800 font-semibold">Original: {originalData.map(d => d.id).join(", ")}</span>
              </div>
            </div>
            {bootstrapSamples.map((sample, idx) => (
              <div key={idx} className="bg-white rounded-lg p-4 border-2 border-gray-200 shadow-sm">
                <div className="flex items-center mb-2">
                  <div className={`w-8 h-8 ${modelColors[idx]} rounded-lg flex items-center justify-center text-white font-bold mr-3`}>
                    {idx + 1}
                  </div>
                  <span className="font-semibold text-gray-700">Sample {idx + 1}</span>
                </div>
                <div className="flex gap-2 flex-wrap mt-2">
                  {sample.map((item, i) => {
                    const originalItem = originalData.find(d => d.id === item);
                    return (
                      <div
                        key={`${idx}-${i}`}
                        className={`${modelColors[idx]} w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md transform transition-all duration-300 hover:scale-110`}
                        style={{
                          animation: `fadeIn 0.5s ease-out ${i * 0.1}s both`
                        }}
                      >
                        {item}
                      </div>
                    );
                  })}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  ✨ Notice: {sample.filter((id, i) => sample.indexOf(id) !== i).length > 0 ? "Some items repeat!" : "All unique"}
                </div>
              </div>
            ))}
          </div>
        );

      case 2:
        return (
          <div className="grid grid-cols-3 gap-4 h-64">
            {bootstrapSamples.map((sample, idx) => (
              <div key={idx} className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-4 border-2 border-gray-200 shadow-lg">
                <div className="flex items-center justify-center mb-3">
                  <div className={`w-16 h-16 ${modelColors[idx]} rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-xl transform transition-all duration-500 hover:scale-110`}>
                    🤖
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-800 mb-1">Model {idx + 1}</div>
                  <div className="text-xs text-gray-600 mb-3">Trained on Sample {idx + 1}</div>
                  <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold">
                    ✓ Trained
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500 text-center">
                    Learning from {sample.length} samples
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 h-64">
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border-2 border-orange-200">
              <div className="text-center mb-3">
                <div className="inline-block bg-gray-800 text-white px-4 py-2 rounded-lg font-bold text-lg">
                  ❓ New Data Point
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="bg-white rounded-lg p-3 border-2 border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-10 h-10 ${modelColors[idx]} rounded-lg flex items-center justify-center text-white font-bold`}>
                      {idx + 1}
                    </div>
                    <div className="text-xs font-semibold text-gray-700">
                      Model {idx + 1}
                    </div>
                  </div>
                  <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-center text-sm font-bold mb-1">
                    Predicts: {idx % 2 === 0 ? "Class 1" : "Class 0"}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-4 border-2 border-green-300">
              <div className="text-center">
                <div className="text-lg font-bold text-green-800 mb-1">🏆 Final Prediction</div>
                <div className="text-2xl font-extrabold text-green-900">Class 1</div>
                <div className="text-sm text-green-700 mt-1">2 out of 3 votes (Majority)</div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
      {/* Progress Indicator */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-gray-800">Visual Bagging Demonstration</h2>
          <span className="text-sm font-semibold text-gray-600">
            Step {step + 1} of {steps.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 min-h-[400px]">
        <div className={`transition-opacity duration-300 ${animationRunning ? "opacity-0" : "opacity-100"}`}>
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">{steps[step].title}</h3>
            <p className="text-gray-600">{steps[step].description}</p>
          </div>
          {renderStep()}
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={step === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            ← Previous
          </button>

          <div className="flex gap-2">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setAnimationRunning(true);
                  setTimeout(() => {
                    setStep(index);
                    setAnimationRunning(false);
                  }, 300);
                }}
                className={`w-3 h-3 rounded-full transition-colors ${
                  step === index
                    ? "bg-blue-500 scale-125"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={step === steps.length - 1}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            Next →
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

