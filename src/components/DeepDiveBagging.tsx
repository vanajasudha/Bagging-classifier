"use client";

import { useState, useEffect } from "react";

interface DataPoint {
  id: string;
  x: number;
  y: number;
  label: number;
}

interface Tree {
  id: number;
  sample: DataPoint[];
  prediction: number;
  accuracy: number;
}

interface DeepDiveBaggingProps {
  onClose?: () => void;
}

export default function DeepDiveBagging({ onClose }: DeepDiveBaggingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [bootstrapSamples, setBootstrapSamples] = useState<DataPoint[][]>([]);
  const [trees, setTrees] = useState<Tree[]>([]);
  const [predictions, setPredictions] = useState<number[]>([]);
  const [finalPrediction, setFinalPrediction] = useState<number | null>(null);
  const [testPoint] = useState<DataPoint>({ id: "?", x: 55, y: 45, label: 0 });
  const [singleTreeAccuracy, setSingleTreeAccuracy] = useState<number>(0);
  const [baggingAccuracy, setBaggingAccuracy] = useState<number>(0);
  const [singleTreeErrors, setSingleTreeErrors] = useState<DataPoint[]>([]);
  const [baggingErrors, setBaggingErrors] = useState<DataPoint[]>([]);

  const steps = [
    {
      title: "Original Dataset",
      description: "Our starting point: a dataset with labeled examples"
    },
    {
      title: "Bootstrap Sampling",
      description: "Create multiple random samples with replacement"
    },
    {
      title: "Train Multiple Trees",
      description: "Each sample trains an independent decision tree"
    },
    {
      title: "Individual Predictions",
      description: "Each tree makes its own prediction"
    },
    {
      title: "Ensemble Voting",
      description: "Final decision by majority vote"
    }
  ];

  // Generate sample data with better distribution
  const generateOriginalData = (): DataPoint[] => {
    const data: DataPoint[] = [];
    // Create two clusters for better visualization
    for (let i = 0; i < 12; i++) {
      data.push({
        id: String.fromCharCode(65 + i),
        x: 20 + Math.random() * 30,
        y: 20 + Math.random() * 30,
        label: 0
      });
    }
    for (let i = 12; i < 24; i++) {
      data.push({
        id: String.fromCharCode(65 + i),
        x: 60 + Math.random() * 30,
        y: 60 + Math.random() * 30,
        label: 1
      });
    }
    return data;
  };

  const [originalData] = useState<DataPoint[]>(generateOriginalData());

  // Generate bootstrap samples with visual feedback
  const generateBootstrapSamples = (data: DataPoint[], numSamples: number = 5): DataPoint[][] => {
    const samples: DataPoint[][] = [];
    for (let i = 0; i < numSamples; i++) {
      const sample: DataPoint[] = [];
      for (let j = 0; j < data.length; j++) {
        const randomIndex = Math.floor(Math.random() * data.length);
        sample.push({ ...data[randomIndex] });
      }
      samples.push(sample);
    }
    return samples;
  };

  // Simulate tree predictions with some realism
  const simulateTreePrediction = (treeIndex: number, testPoint: DataPoint, sample: DataPoint[]): number => {
    // Simulate that trees near the test point predict correctly, others may vary
    const distances = sample.map(p => 
      Math.sqrt(Math.pow(p.x - testPoint.x, 2) + Math.pow(p.y - testPoint.y, 2))
    );
    const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length;
    // Closer points in training = better prediction
    const accuracy = avgDistance < 40 ? 0.8 : 0.6;
    return Math.random() < accuracy ? testPoint.label : 1 - testPoint.label;
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (currentStep === 1 && bootstrapSamples.length === 0) {
      setIsAnimating(true);
      timer = setTimeout(() => {
        const samples = generateBootstrapSamples(originalData, 5);
        setBootstrapSamples(samples);
        setIsAnimating(false);
      }, 800);
    } else if (currentStep === 2 && trees.length === 0) {
      // Wait for bootstrap samples to be ready
      if (bootstrapSamples.length === 0) {
        return;
      }
      setIsAnimating(true);
      timer = setTimeout(() => {
        const treePreds = bootstrapSamples.map((sample, idx) => ({
          prediction: simulateTreePrediction(idx, testPoint, sample),
          accuracy: 0.75 + Math.random() * 0.2
        }));
        setTrees(bootstrapSamples.map((sample, idx) => ({ 
          id: idx, 
          sample: sample,
          prediction: treePreds[idx].prediction,
          accuracy: treePreds[idx].accuracy
        })));
        setIsAnimating(false);
      }, 1000);
    } else if (currentStep === 3 && predictions.length === 0) {
      // Wait for trees to be ready
      if (trees.length === 0) {
        return;
      }
      setIsAnimating(true);
      timer = setTimeout(() => {
        const preds = trees.map(t => t.prediction);
        setPredictions(preds);
        setIsAnimating(false);
      }, 800);
    } else if (currentStep === 4 && finalPrediction === null) {
      // Wait for predictions to be ready
      if (predictions.length === 0) {
        return;
      }
      setIsAnimating(true);
      timer = setTimeout(() => {
        const votes = predictions.reduce((acc, pred) => {
          acc[pred] = (acc[pred] || 0) + 1;
          return acc;
        }, {} as Record<number, number>);
        
        const voteKeys = Object.keys(votes);
        if (voteKeys.length === 0) {
          setIsAnimating(false);
          return;
        }
        
        const final = Number(voteKeys.reduce((a, b) => 
          votes[Number(a)] > votes[Number(b)] ? a : b
        ));
        setFinalPrediction(final);
        setIsAnimating(false);
      }, 100);
    }
    
    // Calculate before/after comparison when step 4 is reached
    if (currentStep >= 4 && finalPrediction !== null && singleTreeAccuracy === 0) {
      setIsAnimating(true);
      timer = setTimeout(() => {
        // Simulate single tree predictions (less accurate)
        const singleTreePreds = originalData.map(point => {
          // Simulate a single tree making mistakes
          return Math.random() < 0.75 ? point.label : 1 - point.label;
        });
        
        // Calculate single tree accuracy
        const singleTreeCorrect = originalData.filter((point, idx) => 
          point.label === singleTreePreds[idx]
        ).length;
        const singleTreeAcc = singleTreeCorrect / originalData.length;
        setSingleTreeAccuracy(singleTreeAcc);
        
        // Find single tree errors
        const singleErrors = originalData.filter((point, idx) => 
          point.label !== singleTreePreds[idx]
        );
        setSingleTreeErrors(singleErrors);
        
        // Simulate bagging predictions (more accurate - ensemble reduces errors)
        const baggingPreds = originalData.map((point, idx) => {
          // Bagging combines multiple trees - more accurate
          // Simulate that bagging corrects some of the single tree's mistakes
          const singleTreeWrong = point.label !== singleTreePreds[idx];
          if (singleTreeWrong) {
            // Bagging has a higher chance of correcting single tree errors
            return Math.random() < 0.65 ? point.label : singleTreePreds[idx];
          }
          return point.label; // Keep correct predictions
        });
        
        // Calculate bagging accuracy
        const baggingCorrect = originalData.filter((point, idx) => 
          point.label === baggingPreds[idx]
        ).length;
        const baggingAcc = baggingCorrect / originalData.length;
        setBaggingAccuracy(baggingAcc);
        
        // Find bagging errors
        const baggingErrorsList = originalData.filter((point, idx) => 
          point.label !== baggingPreds[idx]
        );
        setBaggingErrors(baggingErrorsList);
        
        setIsAnimating(false);
      }, 800);
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [currentStep, originalData, bootstrapSamples, trees, predictions, testPoint, finalPrediction, singleTreeAccuracy]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      if (currentStep === 1) setBootstrapSamples([]);
      if (currentStep === 2) { setTrees([]); }
      if (currentStep === 3) { setPredictions([]); }
      if (currentStep === 4) { setFinalPrediction(null); }
      if (currentStep === 5) { 
        setSingleTreeAccuracy(0);
        setBaggingAccuracy(0);
        setSingleTreeErrors([]);
        setBaggingErrors([]);
      }
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setBootstrapSamples([]);
    setTrees([]);
    setPredictions([]);
    setFinalPrediction(null);
    setSingleTreeAccuracy(0);
    setBaggingAccuracy(0);
    setSingleTreeErrors([]);
    setBaggingErrors([]);
  };

  const getPointColor = (label: number) => {
    return label === 0 ? "rgba(249, 115, 22, 0.8)" : "rgba(59, 130, 246, 0.8)";
  };

  const class0Count = predictions.filter(p => p === 0).length;
  const class1Count = predictions.filter(p => p === 1).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/30 to-purple-900/20 p-4">
      {/* Header */}
      <div className="mb-4">
        <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-indigo-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-3xl">🔬</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-1">
                  Deep Dive into Bagging
                </h1>
                <p className="text-base text-gray-400">Interactive step-by-step visualization of the bagging ensemble method</p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-all duration-200 shadow-md hover:shadow-lg"
                title="Close Deep Dive"
                aria-label="Close Deep Dive"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Step Indicator */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-300 shadow-md ${
                        idx === currentStep
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white scale-110 ring-2 ring-indigo-500"
                          : idx < currentStep
                          ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                          : "bg-gray-700 text-gray-400"
                      }`}
                    >
                      {idx < currentStep ? "✓" : idx + 1}
                    </div>
                    <span
                      className={`text-[10px] mt-2 text-center font-semibold max-w-[70px] ${
                        idx === currentStep ? "text-indigo-300" : idx < currentStep ? "text-green-400" : "text-gray-500"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={`h-1.5 flex-1 mx-2 transition-all duration-500 rounded-full ${
                        idx < currentStep ? "bg-gradient-to-r from-green-500 to-emerald-500" : "bg-gray-700"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 text-center">
              <p className="text-xs font-semibold text-gray-300 bg-gray-700 px-3 py-1.5 rounded-lg inline-block">
                {steps[currentStep].description}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-lg font-semibold hover:from-gray-500 hover:to-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex items-center gap-2 text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>
            <button
              onClick={reset}
              className="px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg font-semibold hover:from-yellow-500 hover:to-orange-600 transition-all shadow-md flex items-center gap-2 text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Reset
            </button>
            <button
              onClick={nextStep}
              disabled={currentStep === steps.length - 1}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex items-center gap-2 text-sm"
            >
              Next
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Main Visualization Area */}
      <div className="bg-gray-800 rounded-xl shadow-lg border-2 border-indigo-800 p-6 min-h-[450px]">
        {currentStep === 0 && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-900/50 to-indigo-900/50 rounded-lg p-4 border-2 border-blue-600 mb-4">
              <h2 className="text-2xl font-bold text-gray-200 mb-2 flex items-center gap-2">
                <span className="text-2xl">📊</span>
                Step 1: Original Dataset
              </h2>
              <p className="text-base text-gray-300 leading-relaxed">
                We start with a dataset containing <strong>{originalData.length} labeled data points</strong>. 
                Each point has features (x, y coordinates) and belongs to a class. 
                <span className="text-orange-400 font-semibold"> Orange points represent Class 0</span> and 
                <span className="text-blue-400 font-semibold"> blue points represent Class 1</span>. 
                The goal is to predict which class a new unseen point belongs to.
              </p>
            </div>
            <div className="relative bg-gradient-to-br from-gray-800 via-blue-900/50 to-purple-900/50 rounded-lg p-6 border-2 border-gray-700" style={{ height: "450px" }}>
              {originalData.map((point, idx) => (
                <div
                  key={point.id}
                  className="absolute rounded-full border-2 border-white shadow-lg transition-all duration-500 hover:scale-125 hover:z-10"
                  style={{
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                    width: "28px",
                    height: "28px",
                    backgroundColor: getPointColor(point.label),
                  }}
                  title={`Point ${point.id}: Class ${point.label} at (${point.x.toFixed(1)}, ${point.y.toFixed(1)})`}
                >
                  <span className="text-xs font-bold text-white flex items-center justify-center h-full drop-shadow-md">
                    {point.id}
                  </span>
                </div>
              ))}
              <div className="absolute bottom-4 left-4 bg-gray-800/95 backdrop-blur-sm px-4 py-3 rounded-lg shadow-lg border-2 border-gray-700">
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-orange-500 shadow-md"></div>
                    <span className="text-gray-200">Class 0 ({originalData.filter(p => p.label === 0).length} points)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-500 shadow-md"></div>
                    <span className="text-gray-200">Class 1 ({originalData.filter(p => p.label === 1).length} points)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-xl p-6 border-2 border-purple-600 mb-6">
              <h2 className="text-3xl font-bold text-gray-200 mb-3 flex items-center gap-3">
                <span className="text-3xl">🔄</span>
                Step 2: Bootstrap Sampling (With Replacement)
              </h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                We create <strong>5 bootstrap samples</strong> by randomly selecting data points <strong className="text-purple-300">with replacement</strong>. 
                This means each sample has the same size as the original dataset, but some points appear multiple times 
                while others may not appear at all. This diversity is key to making bagging effective!
              </p>
              <div className="mt-3 bg-gray-800/60 backdrop-blur-sm px-3 py-2 rounded-lg">
                <p className="text-xs text-gray-300">
                  <strong>💡 Why with replacement?</strong> It ensures each sample is different, allowing trees to learn 
                  different patterns and reducing overfitting when they vote together.
                </p>
              </div>
            </div>
            {isAnimating ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-500 mx-auto mb-4"></div>
                  <p className="text-lg font-semibold text-gray-400">Creating bootstrap samples...</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {bootstrapSamples.map((sample, sampleIdx) => {
                  const duplicates = sample.length - new Set(sample.map(p => p.id)).size;
                  return (
                    <div key={sampleIdx} className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 rounded-lg p-3 border-2 border-indigo-600 shadow-md">
                      <div className="bg-gray-800 rounded-lg p-2 mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-indigo-300 text-xs">Sample {sampleIdx + 1}</h3>
                          <span className="text-[10px] bg-indigo-900/50 text-indigo-300 px-1.5 py-0.5 rounded-full font-semibold">
                            {sample.length}
                          </span>
                        </div>
                        {duplicates > 0 && (
                          <div className="text-[10px] text-orange-400 font-semibold bg-orange-900/50 px-1.5 py-0.5 rounded">
                            {duplicates} duplicates
                          </div>
                        )}
                      </div>
                      <div className="relative bg-gray-800 rounded-lg p-2" style={{ height: "220px" }}>
                        {sample.map((point, idx) => (
                          <div
                            key={`${sampleIdx}-${idx}`}
                            className="absolute rounded-full border border-white shadow-md transition-all duration-300 hover:scale-125 hover:z-10"
                            style={{
                              left: `${point.x}%`,
                              top: `${point.y}%`,
                              width: "18px",
                              height: "18px",
                              backgroundColor: getPointColor(point.label),
                            }}
                            title={`${point.id}`}
                          >
                            <span className="text-[9px] font-bold text-white flex items-center justify-center h-full">
                              {point.id}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border-2 border-green-200 mb-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <span className="text-2xl">🌲</span>
                Step 3: Training Multiple Decision Trees
              </h2>
              <p className="text-base text-gray-700 leading-relaxed">
                Each bootstrap sample trains a separate <strong>decision tree classifier</strong>. Because each tree 
                sees different data (due to bootstrap sampling), they learn different decision boundaries. 
                This diversity is what makes the ensemble powerful - when they vote together, they cancel out individual errors!
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {trees.map((tree, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-3 border-2 border-green-300 shadow-md"
                >
                  <div className="bg-white rounded-lg p-3 mb-2">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-green-800 text-sm">Tree {idx + 1}</h3>
                      <span className="text-[10px] bg-green-200 text-green-800 px-1.5 py-0.5 rounded-full font-semibold">
                        {(tree.accuracy * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-24 bg-gradient-to-br from-green-200 to-emerald-300 rounded-lg flex items-center justify-center mb-2">
                      <div className="text-center">
                        <div className="text-3xl mb-1">🌲</div>
                        <div className="text-[10px] font-bold text-green-800">Decision Tree</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-gray-600 mb-2">
                      Trained on: <span className="font-semibold">{tree.sample.length}</span>
                    </div>
                    <div className="bg-gradient-to-r from-blue-100 to-cyan-100 rounded-lg p-1.5">
                      <div className="text-[10px] text-gray-700 mb-1 font-semibold">Prediction:</div>
                      <div className={`text-xs font-bold text-center px-1.5 py-0.5 rounded ${
                        tree.prediction === 0 
                          ? "bg-orange-100 text-orange-800" 
                          : "bg-blue-100 text-blue-800"
                      }`}>
                        Class {tree.prediction}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg p-3 border-2 border-yellow-300">
              <p className="text-xs text-gray-700">
                <strong>📌 Note:</strong> Each tree is independent and may make different predictions on the same test point 
                because they were trained on different bootstrap samples. This diversity is intentional and beneficial!
              </p>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4 border-2 border-cyan-200 mb-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <span className="text-2xl">🔮</span>
                Step 4: Individual Tree Predictions
              </h2>
              <p className="text-base text-gray-700 leading-relaxed">
                Now we show what each tree predicts for our test point. Notice that different trees may predict differently - 
                this is expected and beneficial! The ensemble will combine these predictions to make a final decision.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
              {predictions.map((pred, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg p-4 border-2 border-cyan-300 text-center shadow-md transform hover:scale-105 transition-transform"
                >
                  <div className="text-xs font-bold text-gray-700 mb-2">Tree {idx + 1}</div>
                  <div className={`text-3xl font-bold mb-2 ${
                    pred === 0 ? "text-orange-600" : "text-blue-600"
                  }`}>
                    {pred}
                  </div>
                  <div className={`text-xs font-bold px-3 py-1 rounded-lg inline-block ${
                    pred === 0 
                      ? "bg-orange-200 text-orange-800" 
                      : "bg-blue-200 text-blue-800"
                  }`}>
                    Class {pred}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4 border-2 border-amber-300">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-800 mb-3">Current Vote Tally</div>
                <div className="flex items-center justify-center gap-6">
                  <div className="text-center bg-white rounded-lg p-4 shadow-md border-2 border-orange-300">
                    <div className="text-3xl font-bold text-orange-600 mb-1">
                      {class0Count}
                    </div>
                    <div className="text-xs text-gray-700 font-semibold">Class 0 Votes</div>
                    <div className="w-12 h-1.5 bg-orange-200 rounded-full mt-2 mx-auto">
                      <div 
                        className="h-1.5 bg-orange-500 rounded-full transition-all duration-500"
                        style={{ width: `${(class0Count / predictions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-2xl text-gray-400 font-bold">vs</div>
                  <div className="text-center bg-white rounded-lg p-4 shadow-md border-2 border-blue-300">
                    <div className="text-3xl font-bold text-blue-600 mb-1">
                      {class1Count}
                    </div>
                    <div className="text-xs text-gray-700 font-semibold">Class 1 Votes</div>
                    <div className="w-12 h-1.5 bg-blue-200 rounded-full mt-2 mx-auto">
                      <div 
                        className="h-1.5 bg-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${(class1Count / predictions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-lg p-4 border-2 border-pink-200 mb-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <span className="text-2xl">🏆</span>
                Step 5: Ensemble Voting & Final Decision
              </h2>
              <p className="text-base text-gray-700 leading-relaxed">
                The final prediction is determined by <strong className="text-pink-700">majority voting</strong>. 
                Each tree gets one vote, and the class with the most votes wins! This democratic approach combines 
                the wisdom of all trees, resulting in a more accurate and robust prediction than any single tree.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
              {predictions.map((pred, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-3 border-2 border-gray-300 text-center shadow-md"
                >
                  <div className="text-[10px] font-bold text-gray-600 mb-1">Tree {idx + 1}</div>
                  <div className={`text-2xl font-bold mb-1 ${
                    pred === 0 ? "text-orange-600" : "text-blue-600"
                  }`}>
                    {pred}
                  </div>
                  <div className="text-[10px] text-gray-500">✓ Voted</div>
                </div>
              ))}
            </div>
            
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl p-6 text-center shadow-xl border-2 border-purple-400">
              <div className="text-white mb-4">
                <div className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
                  <span className="text-3xl">🏆</span>
                  Final Ensemble Prediction
                </div>
                <div className="text-5xl font-bold mt-4 mb-3 bg-white/20 backdrop-blur-sm rounded-xl py-4 inline-block px-8">
                  Class {finalPrediction}
                </div>
                {finalPrediction !== null && (
                  <div className="text-base opacity-95 mt-2">
                    <span className="font-bold">{predictions.filter(p => p === finalPrediction).length} out of {predictions.length} trees</span> voted for Class {finalPrediction}
                    <div className="mt-2 text-sm">
                      ({((predictions.filter(p => p === finalPrediction).length / predictions.length) * 100).toFixed(1)}% consensus)
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4 bg-white/20 rounded-lg p-4 backdrop-blur-sm border border-white/30">
                <div className="text-white text-base font-semibold">
                  ✨ This is why bagging works!
                </div>
                <div className="text-white/90 text-xs mt-1">
                  By combining multiple diverse models, we reduce individual errors and create a more accurate, 
                  stable prediction system.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
              <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
                <div className="text-xl mb-1">📈</div>
                <div className="font-bold text-green-800 text-sm mb-1">Better Accuracy</div>
                <div className="text-xs text-gray-700">Often outperforms single models</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                <div className="text-xl mb-1">⚖️</div>
                <div className="font-bold text-blue-800 text-sm mb-1">Error Reduction</div>
                <div className="text-xs text-gray-700">Diverse trees cancel out mistakes</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 border-2 border-purple-200">
                <div className="text-xl mb-1">🛡️</div>
                <div className="font-bold text-purple-800 text-sm mb-1">More Stable</div>
                <div className="text-xs text-gray-700">Less sensitive to data changes</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Before vs After Comparison Section - Always visible after completing steps */}
      {currentStep >= 4 && finalPrediction !== null && (
        <div className="mt-6">
          <div className="bg-white rounded-xl shadow-xl border-2 border-indigo-100 p-6">
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4 border-2 border-cyan-200 mb-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <span className="text-2xl">📊</span>
                Before vs After Bagging: Impact Comparison
              </h2>
              <p className="text-base text-gray-700 leading-relaxed">
                This side-by-side comparison demonstrates how bagging improves predictions. The <strong>left visualization</strong> shows 
                a single decision tree (before bagging) with more errors, while the <strong>right visualization</strong> shows 
                the bagging ensemble (after bagging) with fewer errors and higher accuracy!
              </p>
            </div>

            {isAnimating || (singleTreeAccuracy === 0 && baggingAccuracy === 0) ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                  <p className="text-lg font-semibold text-gray-600">Calculating predictions...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Accuracy Comparison */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border-2 border-gray-300">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-gray-800 text-sm">Before Bagging (Single Tree)</h3>
                      <span className="bg-gray-400 text-white px-2 py-1 rounded text-xs font-bold">1 Tree</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-700 mb-2">
                      {(singleTreeAccuracy * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                      <div 
                        className="bg-gray-500 h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${singleTreeAccuracy * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-600">
                      {singleTreeErrors.length} incorrect predictions
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-lg p-4 border-2 border-indigo-400 shadow-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-indigo-800 text-sm">After Bagging (Ensemble)</h3>
                      <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-2 py-1 rounded text-xs font-bold">{trees.length} Trees</span>
                    </div>
                    <div className="text-3xl font-bold bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent mb-2">
                      {(baggingAccuracy * 100).toFixed(1)}%
                    </div>
                    <div className="w-full bg-indigo-200 rounded-full h-3 mb-2">
                      <div 
                        className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${baggingAccuracy * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-indigo-700 font-semibold">
                      {baggingErrors.length} incorrect predictions
                      {singleTreeErrors.length > 0 && (
                        <span className="text-green-600 ml-2">
                          (↓ {singleTreeErrors.length - baggingErrors.length} fewer errors!)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Visual Plots Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Before Bagging Plot */}
                  <div className="bg-white rounded-lg p-4 border-2 border-gray-300 shadow-md">
                    <h3 className="font-bold text-gray-800 text-sm mb-3 text-center">Before Bagging: Single Decision Tree</h3>
                    <div className="relative bg-gradient-to-br from-gray-50 to-blue-50 rounded-lg p-4 border border-gray-200" style={{ height: "350px" }}>
                      {originalData.map((point) => {
                        const isError = singleTreeErrors.some(e => e.id === point.id);
                        return (
                          <div
                            key={point.id}
                            className="absolute rounded-full border-2 transition-all duration-300 hover:scale-125 hover:z-10"
                            style={{
                              left: `${point.x}%`,
                              top: `${point.y}%`,
                              width: isError ? "26px" : "22px",
                              height: isError ? "26px" : "22px",
                              backgroundColor: isError 
                                ? "rgba(239, 68, 68, 0.9)" // Red for errors
                                : getPointColor(point.label),
                              borderColor: isError ? "red" : "white",
                              boxShadow: isError ? "0 0 8px rgba(239, 68, 68, 0.8)" : "0 2px 4px rgba(0,0,0,0.2)",
                            }}
                            title={`${point.id}: Class ${point.label}${isError ? " (Wrong Prediction)" : ""}`}
                          >
                            <span className="text-xs font-bold text-white flex items-center justify-center h-full drop-shadow-md">
                              {isError ? "✗" : point.id}
                            </span>
                          </div>
                        );
                      })}
                      <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md border border-gray-200">
                        <div className="flex items-center gap-4 text-xs font-semibold">
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                            <span className="text-gray-700">Class 0</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <span className="text-gray-700">Class 1</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500 border border-white"></div>
                            <span className="text-gray-700">Error</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-center">
                      <div className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1 rounded-full inline-block">
                        {singleTreeErrors.length} prediction errors
                      </div>
                    </div>
                  </div>

                  {/* After Bagging Plot */}
                  <div className="bg-white rounded-lg p-4 border-2 border-indigo-400 shadow-lg">
                    <h3 className="font-bold text-indigo-800 text-sm mb-3 text-center">After Bagging: Ensemble of {trees.length} Trees</h3>
                    <div className="relative bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-lg p-4 border border-indigo-200" style={{ height: "350px" }}>
                      {originalData.map((point) => {
                        const isError = baggingErrors.some(e => e.id === point.id);
                        return (
                          <div
                            key={point.id}
                            className="absolute rounded-full border-2 transition-all duration-300 hover:scale-125 hover:z-10"
                            style={{
                              left: `${point.x}%`,
                              top: `${point.y}%`,
                              width: isError ? "26px" : "22px",
                              height: isError ? "26px" : "22px",
                              backgroundColor: isError 
                                ? "rgba(239, 68, 68, 0.9)" // Red for errors
                                : getPointColor(point.label),
                              borderColor: isError ? "red" : "white",
                              boxShadow: isError ? "0 0 8px rgba(239, 68, 68, 0.8)" : "0 2px 4px rgba(0,0,0,0.2)",
                            }}
                            title={`${point.id}: Class ${point.label}${isError ? " (Wrong Prediction)" : ""}`}
                          >
                            <span className="text-xs font-bold text-white flex items-center justify-center h-full drop-shadow-md">
                              {isError ? "✗" : point.id}
                            </span>
                          </div>
                        );
                      })}
                      <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md border border-indigo-200">
                        <div className="flex items-center gap-4 text-xs font-semibold">
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                            <span className="text-gray-700">Class 0</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <span className="text-gray-700">Class 1</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500 border border-white"></div>
                            <span className="text-gray-700">Error</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-center">
                      <div className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full inline-block">
                        {baggingErrors.length} prediction errors
                        {singleTreeErrors.length > baggingErrors.length && (
                          <span className="ml-2">({singleTreeErrors.length - baggingErrors.length} fewer than single tree!)</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Improvement Summary */}
                {baggingAccuracy > singleTreeAccuracy && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border-2 border-green-300 mt-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-800 mb-2">✨ Improvement Summary</div>
                      <div className="text-2xl font-bold text-green-700">
                        +{((baggingAccuracy - singleTreeAccuracy) * 100).toFixed(1)}% accuracy improvement
                      </div>
                      <div className="text-sm text-green-700 mt-2">
                        Bagging ensemble reduced errors by <strong>{singleTreeErrors.length - baggingErrors.length}</strong> predictions
                      </div>
                      <div className="text-xs text-green-600 mt-2">
                        This demonstrates how combining multiple models through bagging creates a more robust and accurate classifier!
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
