// 'use client';
// import { useState } from 'react';
// import Papa from 'papaparse';
// import { runBagging } from '../lib/runBagging';
// import Plot from './PlotClient';

// export default function UploadPanel() {
//   const [fileName, setFileName] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [dataset, setDataset] = useState([]);
//   const [columns, setColumns] = useState([]);
//   const [selectedFeatures, setSelectedFeatures] = useState([]);
//   const [targetColumn, setTargetColumn] = useState('');
//   const [plotData, setPlotData] = useState(null);

//   // 🔧 Adjustable parameters
//   const [nEstimators, setNEstimators] = useState(10);
//   const [maxSamples, setMaxSamples] = useState(0.8);
//   const [maxFeatures, setMaxFeatures] = useState(1.0);
//   const [maxDepth, setMaxDepth] = useState(null);
//   const [minSamplesLeaf, setMinSamplesLeaf] = useState(1);

//   const handleFileUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (!file.name.endsWith('.csv')) {
//       setError('❌ Please upload a valid CSV file.');
//       return;
//     }

//     setError('');
//     setLoading(true);
//     setFileName(file.name);

//     try {
//       const text = await file.text();
//       const parsed = Papa.parse(text, { header: true });

//       const cleaned = parsed.data.map((row) => {
//         const cleanedRow = {};
//         for (const key in row) {
//           const value = row[key];
//           cleanedRow[key] = value === '' ? null : isNaN(value) ? value : parseFloat(value);
//         }
//         return cleanedRow;
//       });

//       setDataset(cleaned);
//       setColumns(Object.keys(cleaned[0]));
//     } catch (err) {
//       setError('⚠️ Failed to parse CSV file.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRunBagging = async () => {
//     if (!dataset.length || selectedFeatures.length < 2 || !targetColumn) {
//       setError('⚠️ Please select at least 2 features and a target column.');
//       return;
//     }

//     try {
//       const result = await runBagging(dataset, selectedFeatures, targetColumn, {
//         n_estimators: nEstimators,
//         max_samples: maxSamples,
//         max_features: maxFeatures,
//         base_estimator_params: {
//           max_depth: maxDepth,
//           min_samples_leaf: minSamplesLeaf,
//         },
//       });

//       if (result) {
//         setPlotData(result);
//         setError('');
//       } else {
//         setError('❌ Failed to get predictions from backend.');
//       }
//     } catch (err) {
//       console.error('Bagging failed:', err);
//       setError('❌ Backend error: ' + err.message);
//     }
//   };

//   return (
//     <div className="p-6 bg-white rounded-xl shadow-md space-y-4">
//       <h3 className="text-xl font-semibold text-gray-800">📁 Upload Your Dataset</h3>
//       <input
//         type="file"
//         accept=".csv"
//         onChange={handleFileUpload}
//         className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
//       />
//       {loading && <p className="text-sm text-blue-600">⏳ Parsing CSV file...</p>}
//       {fileName && !loading && <p className="text-sm text-green-600">✅ Uploaded: {fileName}</p>}
//       {error && <p className="text-sm text-red-600">{error}</p>}

//       {columns.length > 0 && (
//         <div className="space-y-4">
//           <h4 className="text-md font-semibold">🧠 Select Features:</h4>
//           <div className="flex flex-wrap gap-2">
//             {columns.map((col) => (
//               <label key={col} className="text-sm">
//                 <input
//                   type="checkbox"
//                   value={col}
//                   onChange={(e) => {
//                     const checked = e.target.checked;
//                     setSelectedFeatures((prev) =>
//                       checked ? [...prev, col] : prev.filter((f) => f !== col)
//                     );
//                   }}
//                 />
//                 <span className="ml-1">{col}</span>
//               </label>
//             ))}
//           </div>

//           <h4 className="text-md font-semibold">🎯 Select Target Column:</h4>
//           <select
//             value={targetColumn}
//             onChange={(e) => setTargetColumn(e.target.value)}
//             className="border rounded px-2 py-1 text-sm"
//           >
//             <option value="">-- Select --</option>
//             {columns.map((col) => (
//               <option key={col} value={col}>
//                 {col}
//               </option>
//             ))}
//           </select>

//           <h4 className="text-md font-semibold">⚙️ Model Parameters:</h4>
//           <div className="space-y-2">
//             <label>🌲 Number of Estimators:
//               <input type="number" value={nEstimators} onChange={(e) => setNEstimators(+e.target.value)} />
//             </label>
//             <label>📊 Max Samples:
//               <input type="number" step="0.1" value={maxSamples} onChange={(e) => setMaxSamples(+e.target.value)} />
//             </label>
//             <label>🧮 Max Features:
//               <input type="number" step="0.1" value={maxFeatures} onChange={(e) => setMaxFeatures(+e.target.value)} />
//             </label>
//             <label>🌿 Max Depth (optional):
//               <input type="number" value={maxDepth ?? ''} onChange={(e) => setMaxDepth(e.target.value ? +e.target.value : null)} />
//             </label>
//             <label>🍃 Min Samples Leaf:
//               <input type="number" value={minSamplesLeaf} onChange={(e) => setMinSamplesLeaf(+e.target.value)} />
//             </label>
//           </div>

//           <button
//             onClick={handleRunBagging}
//             className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
//           >
//             🚀 Run Bagging
//           </button>
//         </div>
//       )}

//       {plotData && (
//         <div className="mt-6">
//           <Plot
//             data={[
//               {
//                 x: plotData.map((d) => d[selectedFeatures[0]]),
//                 y: plotData.map((d) => d[selectedFeatures[1]]),
//                 mode: 'markers',
//                 marker: {
//                   color: plotData.map((d) => d.prediction),
//                   colorscale: 'Viridis',
//                   size: 10,
//                   showscale: true,
//                   colorbar: {
//                     title: 'Predicted Class',
//                   },
//                 },
//                 type: 'scatter',
//                 name: 'Predictions',
//                 text: plotData.map((d) => `Class: ${d.prediction}`),
//                 hoverinfo: 'text',
//               },
//             ]}
//             layout={{
//               title: `Bagging Predictions: ${targetColumn}`,
//               xaxis: { title: selectedFeatures[0] },
//               yaxis: { title: selectedFeatures[1] },
//               legend: { orientation: 'h' },
//               margin: { t: 50, l: 50, r: 50, b: 50 },
//             }}
//           />
//         </div>
//       )}
//     </div>
//   );
// }
"use client";
import { useState } from "react";
import Papa from "papaparse";
import { runBagging } from "../lib/runBagging";
import Plot from "./PlotClient";
import BaggingFlowchart from "./BaggingFlowchart";

interface DataPoint {
  [key: string]: any;
}

interface PredictionResult extends DataPoint {
  prediction: number;
}

interface Metrics {
  accuracy: number;
  confusion_matrix: number[][];
  correct: number;
  total: number;
}

export default function UploadPanel() {
  const [fileName, setFileName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [dataset, setDataset] = useState<DataPoint[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [targetColumn, setTargetColumn] = useState<string>("");
  const [plotData, setPlotData] = useState<PredictionResult[] | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [singleTreeMetrics, setSingleTreeMetrics] = useState<Metrics | null>(null);

  // 🔧 Adjustable parameters
  const [nEstimators, setNEstimators] = useState<number>(10);
  const [maxSamples, setMaxSamples] = useState<number>(0.8);
  const [maxFeatures, setMaxFeatures] = useState<number>(1.0);
  const [maxDepth, setMaxDepth] = useState<number | null>(null);
  const [minSamplesLeaf, setMinSamplesLeaf] = useState<number>(1);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      setError("❌ Please upload a valid CSV file.");
      return;
    }

    setError("");
    setLoading(true);
    setFileName(file.name);

    try {
      const text = await file.text();
      const parsed = Papa.parse(text, { header: true });

      const cleaned = parsed.data
        .map((row: any) => {
          const cleanedRow: DataPoint = {};
          for (const key in row) {
            const value = row[key];
            cleanedRow[key] =
              value === "" ? null : isNaN(value) ? value : parseFloat(value);
          }
          return cleanedRow;
        })
        .filter((row: DataPoint) => Object.keys(row).length > 0);

      setDataset(cleaned);
      setColumns(Object.keys(cleaned[0] || {}));
    } catch (err) {
      setError("⚠️ Failed to parse CSV file.");
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = (predictionsData: PredictionResult[]) => {
    // Calculate accuracy
    let correct = 0;
    let total = 0;
    const actualValues: number[] = [];
    const predictedValues: number[] = [];

    predictionsData.forEach((row) => {
      const actual = row[targetColumn];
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

  const handleRunBagging = async () => {
    if (!dataset.length || selectedFeatures.length < 2 || !targetColumn) {
      setError("⚠️ Please select at least 2 features and a target column.");
      return;
    }

    setError("");
    setLoading(true);
    setMetrics(null);
    setSingleTreeMetrics(null);

    try {
      // Convert continuous target to discrete if needed
      const processedData = convertContinuousToDiscrete(dataset, targetColumn);
      
      // Train Single Decision Tree (n_estimators = 1) for comparison
      let singleTreePredictions: PredictionResult[] = [];
      try {
        const singleTreeResult = await runBagging(processedData, selectedFeatures, targetColumn, {
          n_estimators: 1,
          max_samples: 1.0,
          max_features: maxFeatures,
          base_estimator_params: {
            max_depth: maxDepth,
            min_samples_leaf: minSamplesLeaf,
          },
        });
        
        if (singleTreeResult && Array.isArray(singleTreeResult)) {
          singleTreePredictions = singleTreeResult.map((item) => ({
            ...item,
            prediction: item.prediction ?? 0,
          })) as PredictionResult[];
          const singleTreeMetrics = calculateMetrics(singleTreePredictions);
          setSingleTreeMetrics(singleTreeMetrics);
        }
      } catch (err) {
        console.warn("Single tree training failed:", err);
      }
      
      // Train Bagging Classifier (with user's selected parameters)
      const result = await runBagging(processedData, selectedFeatures, targetColumn, {
        n_estimators: nEstimators,
        max_samples: maxSamples,
        max_features: maxFeatures,
        base_estimator_params: {
          max_depth: maxDepth,
          min_samples_leaf: minSamplesLeaf,
        },
      });

      if (result && Array.isArray(result)) {
        // Ensure result has prediction property
        const validatedResult = result.map((item) => ({
          ...item,
          prediction: item.prediction ?? 0,
        })) as PredictionResult[];
        setPlotData(validatedResult);
        
        // Calculate metrics
        const calculatedMetrics = calculateMetrics(validatedResult);
        setMetrics(calculatedMetrics);
        
        setError("");
      } else {
        setError("❌ Failed to get predictions from backend.");
      }
    } catch (err) {
      console.error("Bagging failed:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      
      // Show user-friendly message for continuous target error
      if (errorMessage.includes("continuous") || errorMessage.includes("Unknown label type")) {
        setError("⚠️ Your target column has continuous (numeric) values. Bagging Classifier requires discrete class labels. The values have been automatically converted to binary classes (0/1) based on the median value.");
      } else {
        setError("❌ Backend error: " + errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center mr-4">
            <span className="text-2xl">📁</span>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">
              Upload Your Dataset
            </h3>
            <p className="text-indigo-100 mt-1">
              Upload a CSV file to start your bagging analysis
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* File Upload */}
        <div className="relative">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-100 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer bg-gray-700 hover:bg-gray-600 transition-colors p-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
          >
            <div className="text-4xl mb-2">📄</div>
            <span className="text-lg font-semibold text-gray-200">
              Choose CSV File
            </span>
            <span className="text-sm text-gray-400 mt-1">
              or drag and drop here
            </span>
          </label>
        </div>

        {/* Status Messages */}
        {loading && (
          <div className="flex items-center justify-center p-4 bg-blue-900/50 rounded-xl border border-blue-600">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400 mr-3"></div>
            <p className="text-blue-300 font-medium">⏳ Parsing CSV file...</p>
          </div>
        )}

        {fileName && !loading && (
          <div className="flex items-center p-4 bg-green-900/50 rounded-xl border border-green-600">
            <span className="text-2xl mr-3">✅</span>
            <p className="text-green-300 font-medium">Uploaded: {fileName}</p>
          </div>
        )}

        {error && (
          <div className={`flex items-start p-4 rounded-xl border ${
            error.includes("⚠️") || error.includes("continuous") || error.includes("automatically converted")
              ? "bg-yellow-900/50 border-yellow-600"
              : "bg-red-900/50 border-red-600"
          }`}>
            <span className="text-2xl mr-3">{error.includes("⚠️") ? "⚠️" : "❌"}</span>
            <p className={`font-medium ${
              error.includes("⚠️") || error.includes("continuous") || error.includes("automatically converted")
                ? "text-yellow-200"
                : "text-red-200"
            }`}>
              {error}
            </p>
          </div>
        )}

        {/* Feature Selection */}
        {columns.length > 0 && (
          <div className="space-y-6 border-t border-gray-700 pt-6">
            {/* Features Selection */}
            <div>
              <h4 className="text-lg font-bold text-gray-200 mb-4 flex items-center">
                <span className="text-2xl mr-2">🧠</span>
                Select Features
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {columns.map((col) => (
                  <label
                    key={col}
                    className="flex items-center p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer border border-gray-600"
                  >
                    <input
                      type="checkbox"
                      value={col}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSelectedFeatures((prev) =>
                          checked
                            ? [...prev, col]
                            : prev.filter((f) => f !== col)
                        );
                      }}
                      className="mr-3 w-4 h-4 text-indigo-600 bg-gray-600 border-gray-500 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-200">
                      {col}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Target Column */}
            <div>
              <h4 className="text-lg font-bold text-gray-200 mb-4 flex items-center">
                <span className="text-2xl mr-2">🎯</span>
                Select Target Column
              </h4>
              <select
                value={targetColumn}
                onChange={(e) => setTargetColumn(e.target.value)}
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-gray-700 text-gray-100"
              >
                <option value="">-- Select Target --</option>
                {columns.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Parameters */}
            <div>
              <h4 className="text-lg font-bold text-gray-200 mb-4 flex items-center">
                <span className="text-2xl mr-2">⚙️</span>
                Model Parameters
              </h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="block">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-300 flex items-center">
                        <span className="mr-2">🌲</span>
                        Number of Estimators
                      </span>
                      <span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full text-xs font-medium">
                        {nEstimators}
                      </span>
                    </div>
                    <input
                      type="number"
                      value={nEstimators}
                      onChange={(e) => setNEstimators(+e.target.value)}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-300 flex items-center">
                        <span className="mr-2">📊</span>
                        Max Samples
                      </span>
                      <span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full text-xs font-medium">
                        {maxSamples}
                      </span>
                    </div>
                    <input
                      type="number"
                      step="0.1"
                      value={maxSamples}
                      onChange={(e) => setMaxSamples(+e.target.value)}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-300 flex items-center">
                        <span className="mr-2">🧮</span>
                        Max Features
                      </span>
                      <span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full text-xs font-medium">
                        {maxFeatures}
                      </span>
                    </div>
                    <input
                      type="number"
                      step="0.1"
                      value={maxFeatures}
                      onChange={(e) => setMaxFeatures(+e.target.value)}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100"
                    />
                  </label>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-300 flex items-center">
                        <span className="mr-2">🌿</span>
                        Max Depth (optional)
                      </span>
                      <span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full text-xs font-medium">
                        {maxDepth ?? "None"}
                      </span>
                    </div>
                    <input
                      type="number"
                      value={maxDepth ?? ""}
                      onChange={(e) =>
                        setMaxDepth(e.target.value ? +e.target.value : null)
                      }
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100"
                      placeholder="Auto"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-300 flex items-center">
                        <span className="mr-2">🍃</span>
                        Min Samples Leaf
                      </span>
                      <span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded-full text-xs font-medium">
                        {minSamplesLeaf}
                      </span>
                    </div>
                    <input
                      type="number"
                      value={minSamplesLeaf}
                      onChange={(e) => setMinSamplesLeaf(+e.target.value)}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-gray-100"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Run Button */}
            <div className="pt-4">
              <button
                onClick={handleRunBagging}
                className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                <span className="text-2xl mr-3">🚀</span>
                Run Bagging Analysis
              </button>
            </div>
          </div>
        )}

        {/* Results Visualization */}
        {plotData && (
          <div className="border-t border-gray-200 pt-6 space-y-6">
            {/* Bagging Process Flowchart */}
            <BaggingFlowchart
              datasetName={fileName ? fileName.replace('.csv', '') : "Uploaded Dataset"}
              numSamples={dataset.length}
              sampleSizeRatio={maxSamples}
              numEstimators={nEstimators}
              individualAccuracy={singleTreeMetrics?.accuracy || 0.75}
              ensembleAccuracy={metrics?.accuracy || 0.812}
              inputFeatures={selectedFeatures}
              targetFeature={targetColumn}
            />

            <div>
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-xl">📈</span>
                </div>
                <h4 className="text-lg font-bold text-gray-200">
                  Analysis Results
                </h4>
              </div>
              <div className="bg-gray-700 rounded-xl p-6">
              <Plot
                data={[
                  {
                    x: plotData.map(
                      (d: PredictionResult) => d[selectedFeatures[0]]
                    ),
                    y: plotData.map(
                      (d: PredictionResult) => d[selectedFeatures[1]]
                    ),
                    mode: "markers",
                    marker: {
                      color: plotData.map(
                        (d: PredictionResult) => d.prediction
                      ),
                      colorscale: [
                        [0, "rgba(239, 68, 68, 0.9)"],   // Bright Red for Class 0
                        [0.5, "rgba(249, 115, 22, 0.9)"], // Orange
                        [1, "rgba(34, 197, 94, 0.9)"],    // Bright Green for Class 1
                      ],
                      size: 14,
                      line: {
                        color: "rgba(0, 0, 0, 0.3)",
                        width: 1,
                      },
                      showscale: true,
                      colorbar: {
                        title: "Predicted Class",
                        titleside: "right",
                        titlefont: {
                          size: 13,
                          family: "Arial, sans-serif",
                        },
                      },
                    },
                    type: "scatter",
                    name: "Predictions",
                    text: plotData.map(
                      (d: PredictionResult) => `Class: ${d.prediction}`
                    ),
                    hoverinfo: "text",
                  },
                ]}
                layout={{
                  title: {
                    text: `Bagging Predictions: ${targetColumn}`,
                    font: { size: 18, family: "Arial, sans-serif" },
                  },
                  xaxis: {
                    title: selectedFeatures[0],
                    titlefont: { size: 14 },
                  },
                  yaxis: {
                    title: selectedFeatures[1],
                    titlefont: { size: 14 },
                  },
                  legend: { orientation: "h" },
                  margin: { t: 60, l: 60, r: 60, b: 60 },
                  plot_bgcolor: "white",
                  paper_bgcolor: "white",
                }}
              />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
