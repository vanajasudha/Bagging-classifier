"use client";

import React, { useMemo } from "react";

interface BaggingFlowchartProps {
  datasetName?: string;
  numSamples?: number;
  sampleSizeRatio?: number;
  numEstimators?: number;
  individualAccuracy?: number;
  ensembleAccuracy?: number;
  inputFeatures?: string[];
  targetFeature?: string;
}

export default function BaggingFlowchart({
  datasetName = "Pima Indians Diabetes Data",
  numSamples = 50,
  sampleSizeRatio = 0.7,
  numEstimators = 5,
  individualAccuracy = 0.75,
  ensembleAccuracy = 0.812,
  inputFeatures = ["Glucose", "BloodPressure"],
  targetFeature = "Outcome",
}: BaggingFlowchartProps) {
  const sampleSize = Math.round(numSamples * sampleSizeRatio);
  
  // Create test patient with dynamic feature values
  const testPatient = useMemo(() => {
    const patient: { [key: string]: number } = {};
    inputFeatures.forEach((feat, idx) => {
      // Use example values: Glucose: 150, BloodPressure: 80, or generic values
      if (feat.toLowerCase().includes('glucose')) {
        patient[feat] = 150;
      } else if (feat.toLowerCase().includes('blood') || feat.toLowerCase().includes('pressure')) {
        patient[feat] = 80;
      } else {
        patient[feat] = 100 + idx * 10; // Generic example values
      }
    });
    return patient;
  }, [inputFeatures]);
  
  // Generate stable sample predictions for the test patient
  const modelPredictions = useMemo(() => {
    // Use a seed based on numEstimators to make it stable
    const predictions: number[] = [];
    for (let i = 0; i < numEstimators; i++) {
      // Create a deterministic but varied pattern
      predictions.push((i % 3 === 0 || i % 3 === 1) ? 1 : 0);
    }
    // Ensure majority is 1 for better visualization
    const ones = predictions.filter(p => p === 1).length;
    if (ones <= Math.floor(numEstimators / 2)) {
      // Make majority 1
      for (let i = 0; i < numEstimators && ones <= Math.floor(numEstimators / 2); i++) {
        if (predictions[i] === 0) {
          predictions[i] = 1;
        }
      }
    }
    return predictions;
  }, [numEstimators]);
  
  const majorityVote = useMemo(() => {
    const ones = modelPredictions.filter(p => p === 1).length;
    return ones > modelPredictions.filter(p => p === 0).length ? 1 : 0;
  }, [modelPredictions]);
  
  // Generate stable bootstrap sample indices
  const bootstrapSamples = useMemo(() => {
    return Array.from({ length: numEstimators }, (_, sampleIdx) => {
      const sample: number[] = [];
      for (let i = 0; i < Math.min(5, sampleSize); i++) {
        // Use deterministic but varied indices
        const idx = ((sampleIdx * 7 + i * 11) % numSamples) + 1;
        sample.push(idx);
      }
      return sample;
    });
  }, [numEstimators, sampleSize, numSamples]);

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-indigo-800 p-6 overflow-x-auto">
      <h3 className="text-lg font-bold text-gray-200 mb-6 flex items-center gap-2">
        <span className="text-xl">🔄</span>
        Complete Bagging Process Flowchart
      </h3>

      <div className="space-y-8">
        {/* Step 1: Original Dataset */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
              1
            </div>
            <h4 className="text-base font-bold text-gray-200">Original Dataset</h4>
          </div>
          <div className="bg-gradient-to-br from-blue-900/50 to-indigo-900/50 rounded-xl p-4 border-2 border-blue-600 shadow-md">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white text-2xl shadow-lg">
                📊
              </div>
              <div>
                <p className="font-bold text-gray-200">{datasetName}</p>
                <div className="flex gap-3 mt-1">
                  <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded-full font-semibold">
                    {numSamples} samples
                  </span>
                  <span className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full font-semibold">
                    Features: {inputFeatures.join(", ")}
                  </span>
                  <span className="text-xs bg-purple-900/50 text-purple-300 px-2 py-1 rounded-full font-semibold">
                    Target: {targetFeature}
                  </span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-10 gap-2 mt-3">
              {Array.from({ length: Math.min(10, numSamples) }).map((_, i) => (
                <div
                  key={i}
                  className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 text-white rounded-lg flex items-center justify-center text-xs font-bold shadow-sm"
                >
                  {i + 1}
                </div>
              ))}
              {numSamples > 10 && (
                <div className="w-10 h-10 bg-gray-700 text-gray-400 rounded-lg flex items-center justify-center text-xs font-bold">
                  ...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center">
          <div className="w-1 h-8 bg-gradient-to-b from-blue-400 to-purple-400 rounded-full"></div>
        </div>

        {/* Step 2: Bootstrap Sampling */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
              2
            </div>
            <h4 className="text-base font-bold text-gray-200">Bootstrap Sampling (with replacement)</h4>
            <span className="text-xs bg-purple-900/50 text-purple-300 px-2 py-1 rounded-full font-semibold">
              {numEstimators} samples × {Math.round(sampleSizeRatio * 100)}% size
            </span>
          </div>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: numEstimators }).map((_, sampleIdx) => (
              <div
                key={sampleIdx}
                className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-xl p-3 border-2 border-purple-600 shadow-md"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {sampleIdx + 1}
                  </div>
                  <p className="text-xs font-bold text-gray-200">Sample {sampleIdx + 1}</p>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {bootstrapSamples[sampleIdx].map((sampleIndex, i) => (
                    <div
                      key={i}
                      className="w-6 h-6 bg-gradient-to-br from-purple-400 to-pink-500 text-white rounded text-[10px] flex items-center justify-center font-bold shadow-sm"
                    >
                      {sampleIndex}
                    </div>
                  ))}
                  {sampleSize > 5 && (
                    <div className="w-6 h-6 bg-gray-700 text-gray-400 rounded text-[10px] flex items-center justify-center font-bold">
                      ...
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-medium">
                  {sampleSize} samples
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2 italic text-center">
            ✨ Note: Some samples may appear multiple times (sampling with replacement)
          </p>
        </div>

        {/* Arrow */}
        <div className="flex justify-center">
          <div className="w-1 h-8 bg-gradient-to-b from-purple-400 to-green-400 rounded-full"></div>
        </div>

        {/* Step 3: Independent Model Training */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
              3
            </div>
            <h4 className="text-base font-bold text-gray-200">Independent Model Training</h4>
          </div>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: numEstimators }).map((_, modelIdx) => (
              <div
                key={modelIdx}
                className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 rounded-xl p-3 border-2 border-green-600 shadow-md"
              >
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white text-xl mb-2 shadow-lg">
                    🌳
                  </div>
                  <p className="text-xs font-bold text-gray-200 mb-1">Model {modelIdx + 1}</p>
                  <div className="bg-gray-800 rounded-lg px-2 py-1 border border-green-500 shadow-sm">
                    <p className="text-xs font-bold text-green-300">
                      {(individualAccuracy * 100).toFixed(0)}%
                    </p>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">Accuracy</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center">
          <div className="w-1 h-8 bg-gradient-to-b from-green-400 to-orange-400 rounded-full"></div>
        </div>

        {/* Step 4: Prediction Aggregation (Voting) */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
              4
            </div>
            <h4 className="text-base font-bold text-gray-200">Prediction Aggregation (Majority Vote)</h4>
          </div>
          
          {/* Test Patient Example */}
          <div className="bg-gradient-to-br from-orange-900/50 to-red-900/50 rounded-xl p-4 border-2 border-orange-600 shadow-md mb-4">
            <p className="text-sm font-bold text-gray-200 mb-3">Example Test Patient:</p>
            <div className="bg-gray-800 rounded-lg p-3 border-2 border-orange-500 shadow-sm mb-3">
              <div className="flex gap-4 flex-wrap">
                {inputFeatures.map((feat, idx) => (
                  <div key={idx}>
                    <span className="text-xs font-semibold text-gray-400">{feat}:</span>
                    <span className="text-sm font-bold text-gray-200 ml-2">{testPatient[feat]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Predictions */}
            <div className="grid gap-2 mb-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {modelPredictions.map((pred, idx) => (
                <div
                  key={idx}
                  className="bg-gray-800 rounded-lg p-2 border-2 border-orange-500 shadow-sm"
                >
                  <div className="text-center">
                    <p className="text-[10px] font-semibold text-gray-400 mb-1">Model {idx + 1}</p>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm mx-auto ${
                      pred === 1 
                        ? "bg-gradient-to-br from-green-500 to-emerald-600" 
                        : "bg-gradient-to-br from-red-500 to-rose-600"
                    }`}>
                      {pred}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Final Vote */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-4 shadow-lg border-2 border-indigo-400">
              <div className="text-center">
                <p className="text-xs font-semibold text-white/90 mb-2">Final Prediction (Majority Vote):</p>
                <div className="bg-white rounded-lg p-3 mb-2">
                  <p className="text-2xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {majorityVote}
                  </p>
                </div>
                <p className="text-xs text-white/90 font-medium">
                  ({modelPredictions.filter(p => p === majorityVote).length} out of {numEstimators} models voted for {majorityVote})
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center">
          <div className="w-1 h-8 bg-gradient-to-b from-orange-400 to-indigo-400 rounded-full"></div>
        </div>

        {/* Step 5: Final Ensemble Outcome */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
              5
            </div>
            <h4 className="text-base font-bold text-gray-200">Final Ensemble Outcome</h4>
          </div>
          <div className="bg-gradient-to-br from-indigo-900/50 via-purple-900/50 to-pink-900/50 rounded-xl p-6 border-2 border-indigo-600 shadow-xl">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white text-4xl mx-auto mb-4 shadow-lg">
                🎯
              </div>
              <p className="text-sm font-semibold text-gray-300 mb-2">Bagging Model Accuracy</p>
              <div className="text-5xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                {(ensembleAccuracy * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-gray-400 font-medium">
                Combined prediction from {numEstimators} models
              </p>
            </div>
          </div>
        </div>

        {/* Step 6: Performance Comparison */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
              6
            </div>
            <h4 className="text-base font-bold text-gray-200">Performance Comparison</h4>
          </div>
          <div className="bg-gradient-to-br from-cyan-900/50 to-blue-900/50 rounded-xl p-6 border-2 border-cyan-600 shadow-md">
            <div className="space-y-4">
              {/* Bar Chart */}
              <div className="space-y-3">
                {/* Average Individual Model Accuracy */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-semibold text-gray-300">Average Individual Model Accuracy</p>
                    <span className="text-sm font-bold text-gray-200 bg-gray-700 px-3 py-1 rounded-full">
                      {(individualAccuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-8 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-gray-500 to-gray-600 h-8 rounded-full flex items-center justify-end pr-3 shadow-md transition-all duration-1000"
                      style={{ width: `${individualAccuracy * 100}%` }}
                    >
                      <span className="text-xs font-bold text-white">
                        {(individualAccuracy * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Overall Ensemble Accuracy */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-semibold text-gray-300">Overall Ensemble Accuracy</p>
                    <span className="text-sm font-bold text-indigo-300 bg-indigo-900/50 px-3 py-1 rounded-full">
                      {(ensembleAccuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-indigo-900/50 rounded-full h-8 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-8 rounded-full flex items-center justify-end pr-3 shadow-lg transition-all duration-1000"
                      style={{ width: `${ensembleAccuracy * 100}%` }}
                    >
                      <span className="text-xs font-bold text-white">
                        {(ensembleAccuracy * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Improvement Badge */}
              <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 rounded-lg p-3 border-2 border-green-500 shadow-sm">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-lg">✨</span>
                  <p className="text-sm font-bold text-green-300">
                    Improvement: +{((ensembleAccuracy - individualAccuracy) * 100).toFixed(1)}%
                  </p>
                </div>
                <p className="text-xs text-green-400 text-center mt-1 font-medium">
                  Bagging improves accuracy by combining multiple models!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

