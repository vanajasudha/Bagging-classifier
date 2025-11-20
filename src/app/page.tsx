"use client";
import { useState } from "react";
import ScatterPlot from "../components/ScatterPlot";
import EnhancedScatterPlot from "../components/EnhancedScatterPlot";
import UploadPanel from "../components/UploadPanel";
import DeepDiveBagging from "../components/DeepDiveBagging";
import BaggingVisualFlow from "../components/BaggingVisualFlow";
import BaggingFlowchart from "../components/BaggingFlowchart";

interface DataPoint {
  [key: string]: string | number;
}

interface Metrics {
  accuracy: number;
  confusion_matrix: number[][];
  correct: number;
  total: number;
}

export default function Home() {
  const [selectedDataset, setSelectedDataset] = useState<string>("");
  const [data, setData] = useState<DataPoint[]>([]);
  const [targetFeature, setTargetFeature] = useState<string>("");
  const [inputFeatures, setInputFeatures] = useState<string[]>([]);
  const [numEstimators, setNumEstimators] = useState<number>(10);
  const [sampleSize, setSampleSize] = useState<number>(0.5);
  const [randomState, setRandomState] = useState<number>(42);
  const [showVisualization, setShowVisualization] = useState<boolean>(false);
  const [predictions, setPredictions] = useState<DataPoint[]>([]);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [singleTreeMetrics, setSingleTreeMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [predictionsTableOpen, setPredictionsTableOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"demo" | "upload" | "learn" | "deepdive">(
    "learn"
  );

  const fetchDataset = async (name: string) => {
    setError(""); // Clear previous errors
    try {
      const res = await fetch(`http://localhost:5000/datasets/${name}`);
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: `HTTP ${res.status}: ${res.statusText}` }));
        throw new Error(errorData.error || `Failed to fetch dataset: ${res.status} ${res.statusText}`);
      }
      
      const json = await res.json();
      if (Array.isArray(json) && json.length > 0) {
        setData(json);
        setShowVisualization(false);
        setError(""); // Clear any previous errors on success
      } else {
        throw new Error("Dataset is empty or invalid");
      }
    } catch (err) {
      console.error("Failed to fetch dataset:", err);
      const errorMessage = err instanceof Error 
        ? err.message 
        : "Failed to fetch dataset";
      
      // Check if it's a connection error
      if (errorMessage.includes("Failed to fetch") || errorMessage.includes("fetch")) {
        setError("❌ Cannot connect to backend server. Please make sure the Flask backend is running on http://localhost:5000. Start it with: python backend/app.py");
      } else {
        setError(`❌ Error loading dataset: ${errorMessage}`);
      }
      
      setData([]);
      setShowVisualization(false);
    }
  };

  const handleDatasetSelect = (name: string) => {
    setSelectedDataset(name);
    fetchDataset(name);
    setTargetFeature("");
    setInputFeatures([]);
    setPredictions([]);
    setMetrics(null);
    setSingleTreeMetrics(null);
  };

  const calculateMetrics = (predictionsData: DataPoint[]) => {
    // Calculate accuracy
    let correct = 0;
    let total = 0;
    const actualValues: number[] = [];
    const predictedValues: number[] = [];

    predictionsData.forEach((row) => {
      const actual = row[targetFeature];
      const predicted = row.prediction;
      
      if (actual !== undefined && predicted !== undefined) {
        actualValues.push(Number(actual));
        predictedValues.push(Number(predicted));
        
        if (Number(actual) === Number(predicted)) {
          correct++;
        }
        total++;
      }
    });

    const accuracy = total > 0 ? correct / total : 0;

    // Calculate confusion matrix
    const uniqueClasses = [...new Set([...actualValues, ...predictedValues])].sort((a, b) => a - b);
    const confusionMatrix: number[][] = [];

    if (uniqueClasses.length === 2) {
      // Binary classification
      const [class0, class1] = uniqueClasses;
      let trueNeg = 0, falsePos = 0, falseNeg = 0, truePos = 0;

      actualValues.forEach((actual, idx) => {
        const predicted = predictedValues[idx];
        if (actual === class0 && predicted === class0) trueNeg++;
        else if (actual === class0 && predicted === class1) falsePos++;
        else if (actual === class1 && predicted === class0) falseNeg++;
        else if (actual === class1 && predicted === class1) truePos++;
      });

      confusionMatrix.push([trueNeg, falsePos], [falseNeg, truePos]);
    } else {
      // Multi-class - create NxN matrix
      for (let i = 0; i < uniqueClasses.length; i++) {
        const row: number[] = [];
        for (let j = 0; j < uniqueClasses.length; j++) {
          let count = 0;
          actualValues.forEach((actual, idx) => {
            if (actual === uniqueClasses[i] && predictedValues[idx] === uniqueClasses[j]) {
              count++;
            }
          });
          row.push(count);
        }
        confusionMatrix.push(row);
      }
    }

    return {
      accuracy,
      confusion_matrix: confusionMatrix,
      correct,
      total,
    };
  };

  const convertContinuousToDiscrete = (dataset: DataPoint[], targetCol: string): DataPoint[] => {
    // Check if target values are continuous (have many unique values)
    const targetValues = dataset
      .map(row => Number(row[targetCol]))
      .filter(val => !isNaN(val));
    
    if (targetValues.length === 0) return dataset;
    
    const uniqueValues = new Set(targetValues);
    const isContinuous = uniqueValues.size > 10; // More than 10 unique values = likely continuous
    
    if (!isContinuous) {
      return dataset; // Already discrete, no conversion needed
    }
    
    // Convert to binary classification (high/low) based on median
    const sorted = [...targetValues].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    
    return dataset.map(row => {
      const newRow = { ...row };
      const value = Number(row[targetCol]);
      if (!isNaN(value)) {
        newRow[targetCol] = value >= median ? 1 : 0;
      }
      return newRow;
    });
  };

  const trainModel = async (nEstimators: number, maxSamples: number) => {
    const processedData = convertContinuousToDiscrete(data, targetFeature);
    
    const response = await fetch('http://localhost:5000/bagging', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        dataset: processedData,
        features: inputFeatures,
        target: targetFeature,
        params: {
          n_estimators: nEstimators,
          max_samples: maxSamples,
          max_features: 1.0,
          base_estimator_params: {
            min_samples_leaf: 1,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.error) {
      throw new Error(result.error);
    }

    return Array.isArray(result) ? result : [];
  };

  const handleRunAnalysis = async () => {
    if (!data.length || !inputFeatures.length || !targetFeature) {
      setError("Please select features and target variable");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      // Convert continuous target to discrete if needed
      const processedData = convertContinuousToDiscrete(data, targetFeature);
      
      // Train Single Decision Tree (n_estimators = 1)
      let singleTreePredictions: DataPoint[] = [];
      try {
        singleTreePredictions = await trainModel(1, 1.0);
        const singleTreeMetrics = calculateMetrics(singleTreePredictions);
        setSingleTreeMetrics(singleTreeMetrics);
      } catch (err) {
        console.warn("Single tree training failed:", err);
      }
      
      // Train Bagging Classifier (with user's selected parameters)
      const response = await fetch('http://localhost:5000/bagging', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dataset: processedData,
          features: inputFeatures,
          target: targetFeature,
          params: {
            n_estimators: numEstimators,
            max_samples: sampleSize,
            max_features: 1.0,
            base_estimator_params: {
              min_samples_leaf: 1,
            },
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.error) {
        // Show user-friendly error message
        let errorMsg = result.error;
        if (result.error.includes("continuous") || result.error.includes("Unknown label type")) {
          errorMsg = "⚠️ This dataset has continuous (numeric) target values. Bagging Classifier requires discrete class labels (e.g., 0, 1, 2). The target values have been automatically converted to binary classes (0/1) based on the median value.";
        }
        setError(errorMsg);
        return;
      }

      // Backend returns just an array with predictions
      const predictionsData = Array.isArray(result) ? result : [];
      setPredictions(predictionsData);
      
      // Calculate metrics in frontend
      const calculatedMetrics = calculateMetrics(predictionsData);
      setMetrics(calculatedMetrics);
      
      setShowVisualization(true);
    } catch (err) {
      console.error("Error running analysis:", err);
      setError(err instanceof Error ? err.message : "Failed to run analysis");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900/50 to-gray-800/30">
      {/* Professional Header */}
      <header className="bg-gray-800/95 backdrop-blur-md shadow-sm border-b border-gray-700/60 sticky top-0 z-50">
        <div className="mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-600 rounded-lg flex items-center justify-center shadow-md ring-1 ring-indigo-200/50">
                <svg
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-100 tracking-tight">
                  Bagging Research Platform
                </h1>
                <p className="text-xs text-gray-400 font-medium">
                  Ensemble Learning Analysis & Visualization
                </p>
              </div>
            </div>
            <nav className="flex space-x-2">
              {[
                { id: "learn", label: "Documentation", icon: "📚" },
                { id: "demo", label: "Try It For Yourself", icon: "🧪" },
                { id: "upload", label: "Data Upload", icon: "📁" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() =>
                    setActiveTab(tab.id as "demo" | "upload" | "learn" | "deepdive")
                  }
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                      : "text-gray-400 hover:text-gray-100 hover:bg-gray-700 border border-transparent hover:border-gray-600"
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <div className="mx-auto px-4 py-2">
        {activeTab === "demo" && (
          <div className="grid grid-cols-12 gap-2 h-[calc(100vh-120px)]">
            {/* Left Panel - Configuration */}
            {sidebarOpen && (
              <div className="col-span-4 space-y-2 overflow-y-auto">
                {/* Sidebar Toggle Button - Inside Sidebar */}
                <div className="flex justify-end mb-1">
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="text-gray-400 hover:text-gray-100 hover:bg-gray-700 rounded-md p-1.5 transition-colors"
                    title="Close sidebar"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                </div>
              {/* Dataset Selection Card */}
              <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
                <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="text-base">📊</span>
                    Dataset Selection
                  </h3>
                </div>
                <div className="p-3">
                  <div className="space-y-2">
                    {[
                      {
                        value: "diabetes",
                        name: "Diabetes Dataset",
                        description: "Pima Indians Diabetes Database",
                        samples: 768,
                        features: 8,
                      },
                      {
                        value: "heart",
                        name: "Heart Disease",
                        description: "Cleveland Heart Disease Database",
                        samples: 303,
                        features: 13,
                      },
                      {
                        value: "cancer",
                        name: "Breast Cancer",
                        description: "Wisconsin Breast Cancer Database",
                        samples: 569,
                        features: 30,
                      },
                    ].map((dataset) => (
                      <div
                        key={dataset.value}
                        onClick={() => handleDatasetSelect(dataset.value)}
                        className={`p-3 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                          selectedDataset === dataset.value
                            ? "border-indigo-500 bg-gradient-to-br from-indigo-900/50 to-purple-900/50 shadow-md"
                            : "border-gray-700 hover:border-indigo-500 hover:bg-gradient-to-br hover:from-gray-800 hover:to-indigo-900/30"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className={`text-sm font-bold ${
                              selectedDataset === dataset.value ? "text-indigo-300" : "text-gray-100"
                            }`}>
                              {dataset.name}
                            </h4>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {dataset.description}
                            </p>
                            <div className="flex space-x-3 mt-2">
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                selectedDataset === dataset.value 
                                  ? "bg-indigo-900/50 text-indigo-300 font-semibold" 
                                  : "bg-gray-700 text-gray-400"
                              }`}>
                                {dataset.samples} samples
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                selectedDataset === dataset.value 
                                  ? "bg-purple-900/50 text-purple-300 font-semibold" 
                                  : "bg-gray-700 text-gray-400"
                              }`}>
                                {dataset.features} features
                              </span>
                            </div>
                          </div>
                          {selectedDataset === dataset.value && (
                            <div className="ml-2">
                              <div className="w-6 h-6 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                                <svg
                                  className="w-3.5 h-3.5 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feature Configuration Card */}
              {data.length > 0 && (
                <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
                  <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="text-base">⚙️</span>
                      Feature Configuration
                    </h3>
                  </div>
                  <div className="p-2 space-y-3">
                    {/* Target Variable */}
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1">
                        Target Variable
                      </label>
                      <select
                        className="w-full px-3 py-2 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100 text-sm font-medium transition-all shadow-sm hover:shadow-md"
                        value={targetFeature}
                        onChange={(e) => setTargetFeature(e.target.value)}
                      >
                        <option value="">Select target variable...</option>
                        {data[0] &&
                          Object.keys(data[0]).map((key) => (
                            <option key={key} value={key}>
                              {key}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Input Features */}
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1">
                        Input Features
                      </label>
                      <select
                        multiple
                        className="w-full px-3 py-2 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100 text-sm h-28 font-medium transition-all shadow-sm hover:shadow-md"
                        value={inputFeatures}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                          setInputFeatures(
                            Array.from(
                              e.target.selectedOptions,
                              (opt) => opt.value
                            )
                          )
                        }
                      >
                        {data[0] &&
                          Object.keys(data[0]).map((key) => (
                            <option key={key} value={key}>
                              {key}
                            </option>
                          ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        Hold Ctrl/Cmd to select multiple
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ML Model Parameters Card */}
              {data.length > 0 && (
                <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
                  <div className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="text-base">🎛️</span>
                      ML Model Parameters
                    </h3>
                  </div>
                  <div className="p-2 space-y-3">
                    {/* Number of Estimators */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-xs font-medium text-gray-300">
                          Number of Estimators
                        </label>
                        <span className="text-xs font-semibold text-gray-300 bg-gray-700 px-1.5 py-0.5 rounded">
                          {numEstimators}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={numEstimators}
                        onChange={(e) =>
                          setNumEstimators(Number(e.target.value))
                        }
                        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-0.5">
                        <span>1</span>
                        <span>100</span>
                      </div>
                    </div>

                    {/* Sample Size */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-xs font-medium text-gray-300">
                          Sample Size Ratio
                        </label>
                        <span className="text-xs font-semibold text-gray-300 bg-gray-700 px-1.5 py-0.5 rounded">
                          {(sampleSize * 100).toFixed(0)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.1"
                        value={sampleSize}
                        onChange={(e) => setSampleSize(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                        <span>10%</span>
                        <span>100%</span>
                      </div>
                    </div>

                    {/* Random State */}
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1">
                        Random State (Seed)
                      </label>
                      <input
                        type="number"
                        value={randomState}
                        onChange={(e) => setRandomState(Number(e.target.value))}
                        className="w-full px-3 py-2 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100 text-sm font-medium transition-all shadow-sm hover:shadow-md"
                        placeholder="42"
                      />
                    </div>

                    {/* Run Analysis Button */}
                    {inputFeatures.length > 0 && targetFeature && (
                      <button
                        onClick={handleRunAnalysis}
                        disabled={loading}
                        className="w-full py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-sm font-bold rounded-xl hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            <span>Training Model...</span>
                          </>
                        ) : (
                          <>
                            <span className="text-base">🚀</span>
                            <span>Run Analysis</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
              </div>
            )}

            {/* Sidebar Toggle Button - Outside Sidebar (when closed) */}
            {!sidebarOpen && (
              <div className="col-span-1 flex items-start pt-1">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="text-gray-400 hover:text-gray-100 hover:bg-gray-700 rounded-md p-1.5 transition-colors"
                  title="Open sidebar"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}

            {/* Right Panel - Visualization */}
            <div className={sidebarOpen ? "col-span-8" : "col-span-12"}>
              {error && (
                <div className={`border-2 rounded-xl p-4 mb-6 shadow-lg ${
                  error.includes("⚠️") || error.includes("continuous") || error.includes("automatically converted")
                    ? "bg-gradient-to-r from-yellow-900/50 to-amber-900/50 border-yellow-600"
                    : "bg-gradient-to-r from-red-900/50 to-rose-900/50 border-red-600"
                }`}>
                  <div className="flex items-start">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                      error.includes("⚠️") || error.includes("continuous") || error.includes("automatically converted")
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}>
                      <span className="text-xl">{error.includes("⚠️") ? "⚠️" : "❌"}</span>
                    </div>
                    <p className={`font-bold text-sm leading-relaxed ${
                      error.includes("⚠️") || error.includes("continuous") || error.includes("automatically converted")
                        ? "text-yellow-200"
                        : "text-red-200"
                    }`}>
                      {error}
                    </p>
                  </div>
                </div>
              )}
              
              {showVisualization &&
              predictions.length > 0 &&
              inputFeatures.length > 0 &&
              targetFeature ? (
                <div className="h-full space-y-2 overflow-y-auto">
                  {/* Results Header with Metrics */}
                  <div className="bg-gradient-to-r from-gray-800 to-blue-900/30 rounded-xl shadow-lg border-2 border-indigo-800 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
                          <span className="text-xl">📈</span>
                          Model Predictions & Results
                        </h2>
                        <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-indigo-900/50 text-indigo-300 rounded-full text-xs font-semibold">Dataset: {selectedDataset}</span>
                          <span className="px-2 py-0.5 bg-purple-900/50 text-purple-300 rounded-full text-xs font-semibold">{inputFeatures.length} Features</span>
                          <span className="px-2 py-0.5 bg-pink-900/50 text-pink-300 rounded-full text-xs font-semibold">Target: {targetFeature}</span>
                        </p>
                      </div>
                      <div className="flex space-x-3">
                        <div className="text-center bg-gradient-to-br from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl shadow-lg">
                          <div className="text-xl font-bold">{numEstimators}</div>
                          <div className="text-xs font-semibold">Estimators</div>
                        </div>
                        <div className="text-center bg-gradient-to-br from-purple-500 to-pink-600 text-white px-4 py-2 rounded-xl shadow-lg">
                          <div className="text-xl font-bold">{(sampleSize * 100).toFixed(0)}%</div>
                          <div className="text-xs font-semibold">Sample</div>
                        </div>
                        <div className="text-center bg-gradient-to-br from-pink-500 to-rose-600 text-white px-4 py-2 rounded-xl shadow-lg">
                          <div className="text-xl font-bold">{predictions.length}</div>
                          <div className="text-xs font-semibold">Samples</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bagging Process Flowchart */}
                  <BaggingFlowchart
                    datasetName={selectedDataset ? `${selectedDataset.charAt(0).toUpperCase() + selectedDataset.slice(1)} Dataset` : "Pima Indians Diabetes Data"}
                    numSamples={data.length}
                    sampleSizeRatio={sampleSize}
                    numEstimators={numEstimators}
                    individualAccuracy={singleTreeMetrics?.accuracy || 0.75}
                    ensembleAccuracy={metrics?.accuracy || 0.812}
                    inputFeatures={inputFeatures}
                    targetFeature={targetFeature}
                  />

                  {/* Before/After Accuracy Comparison - Compact */}
                  {(singleTreeMetrics || metrics) && (
                    <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-purple-800 p-4">
                      <h3 className="text-sm font-bold text-gray-200 mb-3 flex items-center gap-2">
                        <span className="text-base">⚖️</span>
                        Accuracy Comparison: Single Tree vs Bagging
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        {/* Single Decision Tree */}
                        <div className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl p-4 border-2 border-gray-600 shadow-md">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-xs font-bold text-gray-300">Before Bagging</div>
                            <div className="bg-gray-600 text-white px-2 py-1 rounded-lg text-xs font-bold">1 Tree</div>
                          </div>
                          {singleTreeMetrics ? (
                            <>
                              <div className="text-3xl font-bold text-gray-200 mb-2">
                                {(singleTreeMetrics.accuracy * 100).toFixed(2)}%
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex-1 bg-gray-600 rounded-full h-2.5 shadow-inner">
                                  <div 
                                    className="bg-gradient-to-r from-gray-500 to-gray-600 h-2.5 rounded-full transition-all duration-1000 shadow-sm"
                                    style={{ width: `${singleTreeMetrics.accuracy * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                              <div className="text-xs font-semibold text-gray-300 bg-gray-700/50 px-2 py-1 rounded-lg inline-block">
                                {singleTreeMetrics.correct} / {singleTreeMetrics.total} correct
                              </div>
                            </>
                          ) : (
                            <div className="text-xs text-gray-500">Calculating...</div>
                          )}
                        </div>

                        {/* Bagging Classifier */}
                        <div className="bg-gradient-to-br from-indigo-900/50 via-purple-900/50 to-pink-900/50 rounded-xl p-4 border-2 border-indigo-500 shadow-xl transform scale-[1.02]">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-xs font-bold text-indigo-300">After Bagging</div>
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-md">{numEstimators} Trees</div>
                          </div>
                          {metrics ? (
                            <>
                              <div className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
                                {(metrics.accuracy * 100).toFixed(2)}%
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex-1 bg-indigo-900/50 rounded-full h-2.5 shadow-inner">
                                  <div 
                                    className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-2.5 rounded-full transition-all duration-1000 shadow-lg"
                                    style={{ width: `${metrics.accuracy * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                              <div className="text-xs font-semibold text-indigo-300 bg-gray-700/70 px-2 py-1 rounded-lg inline-block mb-1">
                                {metrics.correct} / {metrics.total} correct
                              </div>
                              {singleTreeMetrics && metrics.accuracy > singleTreeMetrics.accuracy && (
                                <div className="mt-1 text-xs font-bold text-green-300 bg-green-900/50 px-2 py-1 rounded-lg inline-block">
                                  ✨ +{((metrics.accuracy - singleTreeMetrics.accuracy) * 100).toFixed(2)}% improvement
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="text-xs text-gray-500">Calculating...</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Performance Metrics - Compact */}
                  {metrics && (
                    <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-cyan-800 p-4">
                      <h3 className="text-sm font-bold text-gray-200 mb-3 flex items-center gap-2">
                        <span className="text-base">📊</span>
                        Detailed Metrics
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 rounded-xl p-4 border-2 border-blue-600 shadow-md">
                          <div className="text-xs text-blue-300 font-bold mb-1 uppercase tracking-wide">Accuracy</div>
                          <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-1">
                            {(metrics.accuracy * 100).toFixed(2)}%
                          </div>
                          <div className="text-xs text-blue-400 font-semibold">Correct / Total</div>
                        </div>
                        {metrics.confusion_matrix && (
                          <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-xl p-4 border-2 border-purple-600 shadow-md">
                            <div className="text-xs text-purple-300 font-bold mb-2 uppercase tracking-wide">Confusion Matrix</div>
                            <div className="grid grid-cols-2 gap-2 text-center">
                              {metrics.confusion_matrix.map((row, i) =>
                                row.map((cell, j) => (
                                  <div
                                    key={`${i}-${j}`}
                                    className={`p-2 rounded-lg text-sm font-bold shadow-sm ${
                                      i === j
                                        ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white"
                                        : "bg-gradient-to-br from-red-800 to-pink-800 text-gray-200"
                                    }`}
                                  >
                                    {cell}
                                  </div>
                                ))
                              )}
                            </div>
                            <div className="text-xs text-purple-400 font-semibold mt-2 text-center">
                              [TN, FP] / [FN, TP]
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Predictions Comparison Table - Accordion */}
                  <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-gray-700 overflow-hidden">
                    <button
                      onClick={() => setPredictionsTableOpen(!predictionsTableOpen)}
                      className="w-full flex items-center justify-between p-4 hover:bg-gradient-to-r hover:from-gray-700 hover:to-blue-900/30 transition-all"
                    >
                      <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2">
                        <span className="text-base">📋</span>
                        Sample Predictions (First 10 rows)
                      </h3>
                      <svg
                        className={`w-3 h-3 text-gray-400 transition-transform duration-200 ${
                          predictionsTableOpen ? "transform rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {predictionsTableOpen && (
                      <div className="border-t border-gray-700 p-1.5">
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead className="bg-gray-700">
                              <tr>
                                <th className="px-2 py-1.5 text-left font-medium text-gray-200">Actual</th>
                                <th className="px-2 py-1.5 text-left font-medium text-gray-200">Predicted</th>
                                <th className="px-2 py-1.5 text-left font-medium text-gray-200">Match</th>
                                {inputFeatures.slice(0, 2).map((feat) => (
                                  <th key={feat} className="px-2 py-1.5 text-left font-medium text-gray-200">{feat}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                              {predictions.slice(0, 10).map((row, idx) => {
                                const actual = row[targetFeature];
                                const predicted = row.prediction;
                                const isCorrect = actual === predicted;
                                return (
                                  <tr key={idx} className={isCorrect ? "bg-green-900/30" : "bg-red-900/30"}>
                                    <td className="px-2 py-1.5 font-medium text-gray-200">{String(actual)}</td>
                                    <td className="px-2 py-1.5 font-medium text-gray-200">{String(predicted)}</td>
                                    <td className="px-2 py-1.5">
                                      {isCorrect ? (
                                        <span className="text-green-400 font-bold">✓</span>
                                      ) : (
                                        <span className="text-red-400 font-bold">✗</span>
                                      )}
                                    </td>
                                    {inputFeatures.slice(0, 2).map((feat) => (
                                      <td key={feat} className="px-2 py-1.5 text-gray-400">
                                        {typeof row[feat] === "number"
                                          ? Number(row[feat]).toFixed(3)
                                          : String(row[feat])}
                                      </td>
                                    ))}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                          Showing first 10 predictions. Total: {predictions.length} predictions
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Visualization - Actual vs Predicted */}
                  <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-purple-800 p-4">
                    <h3 className="text-base font-bold text-gray-200 mb-3 flex items-center gap-2">
                      <span className="text-lg">📊</span>
                      Data Visualization
                    </h3>
                    <EnhancedScatterPlot
                      data={predictions}
                      xFeature={inputFeatures[0]}
                      yFeature={targetFeature}
                      targetFeature={targetFeature}
                      predictions={predictions.map((p) => Number(p.prediction))}
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-gray-800 via-blue-900/20 to-purple-900/20 rounded-xl shadow-lg border-2 border-indigo-800 h-full flex items-center justify-center">
                  <div className="text-center max-w-md px-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl transform hover:scale-110 transition-transform">
                      <svg
                        className="w-10 h-10 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-3">
                      Ready for Analysis
                    </h3>
                    <p className="text-gray-400 mb-6 leading-relaxed">
                      Select a dataset, configure features and parameters, then
                      click "Run Analysis" to visualize the results.
                    </p>
                    {!selectedDataset && (
                      <div className="flex items-center justify-center text-sm text-indigo-400 font-semibold bg-indigo-900/50 px-4 py-2 rounded-full inline-block">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 16l-4-4m0 0l4-4m-4 4h18"
                          />
                        </svg>
                        Start by selecting a dataset
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "upload" && (
          <div className="max-w-4xl mx-auto">
            <UploadPanel />
          </div>
        )}

        {activeTab === "deepdive" && (
          <div className="max-w-7xl mx-auto">
            <DeepDiveBagging onClose={() => setActiveTab("learn")} />
          </div>
        )}

        {activeTab === "learn" && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Visual Flow: Why Bagging and How It Works */}
            <BaggingVisualFlow />

            {/* Deep Dive into Bagging CTA - At the End */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl shadow-lg border-2 border-purple-500 overflow-hidden">
              <div className="p-6 text-center">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-md">
                    <span className="text-2xl">🔬</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    Deep Dive into Bagging
                  </h3>
                </div>
                <p className="text-white/90 text-sm mb-4 max-w-2xl mx-auto">
                  Explore interactive step-by-step animations showing bootstrap sampling, tree training, and ensemble voting.
                </p>
                <button
                  onClick={() => setActiveTab("deepdive")}
                  className="bg-gray-800 text-indigo-300 px-6 py-3 rounded-lg font-semibold text-base hover:bg-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 inline-flex items-center gap-2"
                >
                  <span>🚀</span>
                  <span>Start Interactive Deep Dive</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
