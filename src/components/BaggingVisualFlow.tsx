"use client";

import React, { useState, useEffect } from "react";

export default function BaggingVisualFlow() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showMondayDiagnosis, setShowMondayDiagnosis] = useState(false);
  const [showTuesdayDiagnosis, setShowTuesdayDiagnosis] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [showDoctors, setShowDoctors] = useState(false);
  const [showIndividualDiagnoses, setShowIndividualDiagnoses] = useState(false);
  const [showConsensus, setShowConsensus] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [showAggregation, setShowAggregation] = useState(false);

  const steps = [
    "Step 1: Why Should They Know Bagging",
    "Step 2: What is Bagging",
    "Step 3: Collaborative Diagnosis",
    "Step 4: Visual Bagging Process"
  ];

  useEffect(() => {
    // Reset all animations when step changes
    setShowMondayDiagnosis(false);
    setShowTuesdayDiagnosis(false);
    setShowWarning(false);
    setShowDoctors(false);
    setShowIndividualDiagnoses(false);
    setShowConsensus(false);
    setShowSamples(false);
    setShowAggregation(false);

    // Animate based on current step
    if (currentStep === 0) {
      setTimeout(() => setShowMondayDiagnosis(true), 500);
      setTimeout(() => setShowTuesdayDiagnosis(true), 2000);
      setTimeout(() => setShowWarning(true), 3500);
    } else if (currentStep === 1) {
      setTimeout(() => setShowDoctors(true), 500);
    } else if (currentStep === 2) {
      setTimeout(() => setShowIndividualDiagnoses(true), 500);
      setTimeout(() => setShowConsensus(true), 2500);
    } else if (currentStep === 3) {
      setTimeout(() => setShowSamples(true), 500);
      setTimeout(() => setShowAggregation(true), 3000);
    }
  }, [currentStep]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
  };

  const renderStep1 = () => (
    <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700/60 overflow-hidden backdrop-blur-sm">
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-8 py-5 shadow-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-8 bg-white/30 rounded-full"></div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Step 1: The Risk of a Single Specialist</h2>
            <p className="text-white/90 text-sm font-medium mt-0.5">Why relying on just one source can be unstable</p>
          </div>
        </div>
      </div>

      <div className="p-8 bg-gradient-to-br from-slate-900/80 via-amber-900/30 to-orange-900/20 backdrop-blur-sm">
        <p className="text-base text-gray-300 mb-6 text-center max-w-2xl mx-auto leading-relaxed font-medium">
          Imagine a patient with a rare, tricky condition. A single highly-trained specialist, Doctor Alex, examines them.
        </p>

        {/* Patient Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg ring-2 ring-cyan-200/50 transform rotate-3">
              <span className="text-4xl">🏥</span>
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-amber-400 rounded-full ring-2 ring-white animate-pulse"></div>
          </div>
        </div>

        {/* Diagnoses Timeline */}
        <div className="space-y-3 max-w-2xl mx-auto mb-6">
          {/* Monday Diagnosis */}
          <div className={`bg-gray-700/90 backdrop-blur-sm rounded-lg p-4 border transition-all duration-700 shadow-sm ${
            showMondayDiagnosis ? "border-rose-500 shadow-md scale-[1.02]" : "border-gray-600"
          }`}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-500 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-lg">📅</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-200 text-sm">Diagnosis on Monday:</p>
                </div>
              </div>
              {showMondayDiagnosis && (
                <div className="px-5 py-2.5 bg-gradient-to-r from-rose-900/50 to-rose-800/50 text-rose-300 rounded-lg font-bold text-lg border-2 border-rose-500 shadow-sm ring-1 ring-rose-700/50">
                  Condition 'B'
                </div>
              )}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <div className="w-0.5 h-6 bg-gradient-to-b from-gray-300 to-gray-400 rounded-full"></div>
          </div>

          {/* Tuesday Diagnosis */}
          <div className={`bg-gray-700/90 backdrop-blur-sm rounded-lg p-4 border transition-all duration-700 shadow-sm ${
            showTuesdayDiagnosis ? "border-emerald-500 shadow-md scale-[1.02]" : "border-gray-600"
          }`}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-lg">📅</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-200 text-xs">Diagnosis on Tuesday (after looking at a few new records):</p>
                </div>
              </div>
              {showTuesdayDiagnosis && (
                <div className="px-5 py-2.5 bg-gradient-to-r from-emerald-900/50 to-teal-900/50 text-emerald-300 rounded-lg font-bold text-lg border-2 border-emerald-500 shadow-sm ring-1 ring-emerald-700/50">
                  Condition 'A'
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dr. Alex */}
        <div className="flex justify-center items-center gap-3 mb-6">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-violet-400 via-purple-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-md ring-2 ring-violet-200/50">
              <span className="text-3xl">👨‍⚕️</span>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-400 rounded-full ring-2 ring-white"></div>
          </div>
          <div className="text-left">
            <p className="text-lg font-bold text-gray-200">Dr. Alex</p>
            <p className="text-sm font-medium text-rose-400 bg-rose-900/50 px-2 py-0.5 rounded inline-block">Inconsistent</p>
          </div>
        </div>

        {/* Warning Box */}
        {showWarning && (
          <div className="max-w-2xl mx-auto bg-gradient-to-r from-amber-900/90 via-orange-900/90 to-amber-800/90 backdrop-blur-sm border border-amber-600/60 rounded-xl p-5 shadow-lg transform transition-all duration-1000 ring-1 ring-amber-700/50">
            <div className="flex items-start gap-3">
              <span className="text-3xl animate-bounce flex-shrink-0">⚠️</span>
              <div>
                <p className="text-sm text-gray-200 font-semibold leading-relaxed">
                  A single specialist (like Dr. Alex) can be easily swayed by a few strange symptoms. 
                  This makes the diagnosis <span className="text-amber-300 font-bold text-base">unreliable</span> and prone to error!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700/60 overflow-hidden backdrop-blur-sm">
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 px-8 py-5 shadow-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-8 bg-white/30 rounded-full"></div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Step 2: What is Bagging?</h2>
            <p className="text-white/90 text-sm font-medium mt-0.5">Multiple doctors' opinions for confident diagnosis</p>
          </div>
        </div>
      </div>

      <div className="p-8 bg-gradient-to-br from-indigo-900/80 via-purple-900/30 to-violet-900/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <p className="text-base text-gray-300 mb-6 text-center leading-relaxed font-medium">
            Imagine you're diagnosing a patient and want multiple doctors' opinions to be more confident in your diagnosis.
          </p>

          {/* Three Doctors */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map((doctorNum, idx) => (
              <div
                key={doctorNum}
                className={`transform transition-all duration-700 ${
                  showDoctors
                    ? "scale-100 opacity-100 translate-y-0"
                    : "scale-0 opacity-0 translate-y-10"
                }`}
                style={{ transitionDelay: `${idx * 200}ms` }}
              >
                <div className="bg-gray-700/90 backdrop-blur-sm rounded-lg p-5 border border-gray-600/60 shadow-sm hover:shadow-md transition-all hover:border-indigo-500/60 hover:scale-[1.02]">
                  <div className="flex flex-col items-center">
                    <div className={`w-14 h-14 bg-gradient-to-br ${
                      idx === 0 ? "from-cyan-400 via-blue-500 to-indigo-500" :
                      idx === 1 ? "from-purple-400 via-violet-500 to-purple-600" :
                      "from-pink-400 via-rose-500 to-pink-600"
                    } rounded-xl flex items-center justify-center shadow-md mb-3 ring-2 ring-opacity-30 ${
                      idx === 0 ? "ring-cyan-700" :
                      idx === 1 ? "ring-purple-700" :
                      "ring-pink-700"
                    }`}>
                      <span className="text-2xl">👨‍⚕️</span>
                    </div>
                    <p className="font-semibold text-gray-200 mb-1 text-sm">Doctor {doctorNum}</p>
                    <p className="text-xs text-gray-400 font-medium">Different expertise</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Final Decision */}
          {showDoctors && (
            <div className="mt-6 bg-gradient-to-r from-emerald-900/90 via-teal-900/90 to-cyan-900/90 backdrop-blur-sm border border-emerald-600/60 rounded-lg p-4 shadow-md transform transition-all duration-700 ring-1 ring-emerald-700/50">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📋</span>
                <p className="text-lg font-bold text-emerald-300">Final Decision: Majority Vote</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700/60 overflow-hidden backdrop-blur-sm">
      <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 px-8 py-5 shadow-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-8 bg-white/30 rounded-full"></div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Step 3: The Collaborative Diagnosis</h2>
            <p className="text-white/90 text-sm font-medium mt-0.5">The patient arrives. Let's see the combined decision.</p>
          </div>
        </div>
      </div>

      <div className="p-8 bg-gradient-to-br from-teal-900/80 via-cyan-900/30 to-blue-900/20 backdrop-blur-sm">
        <p className="text-base text-gray-300 mb-6 text-center max-w-2xl mx-auto leading-relaxed font-medium">
          The tricky patient from Step 1 comes in. The team of three independent specialists examines them and gives their private diagnosis.
        </p>

        {/* Three Specialists */}
        <div className="grid grid-cols-3 gap-3 mb-6 max-w-3xl mx-auto">
          {[
            { num: 1, diagnosis: "Diagnosis 'A'", bg: "from-emerald-100 via-teal-100 to-cyan-100", border: "border-emerald-400", emoji: "👨‍⚕️" },
            { num: 2, diagnosis: "Diagnosis 'A'", bg: "from-emerald-100 via-teal-100 to-cyan-100", border: "border-emerald-400", emoji: "👩‍⚕️" },
            { num: 3, diagnosis: "Diagnosis 'B'", bg: "from-rose-100 via-pink-100 to-rose-200", border: "border-rose-400", emoji: "👨‍⚕️" },
          ].map((specialist, idx) => (
            <div
              key={idx}
              className={`bg-gradient-to-br ${specialist.bg} rounded-lg p-4 border ${specialist.border} shadow-sm transform transition-all duration-700 ring-1 ${
                idx === 2 ? "ring-rose-200/50" : "ring-emerald-200/50"
              } ${
                showIndividualDiagnoses
                  ? "scale-100 opacity-100 translate-y-0"
                  : "scale-0 opacity-0 translate-y-10"
              } hover:shadow-md`}
              style={{ transitionDelay: `${idx * 300}ms` }}
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{specialist.emoji}</div>
                <p className="font-semibold text-gray-200 mb-2 text-xs">Specialist {specialist.num} says:</p>
                <div className="bg-gray-800/90 backdrop-blur-sm rounded-lg p-3 border border-gray-600/60 shadow-sm">
                  <p className="text-lg font-bold text-gray-100">{specialist.diagnosis}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Team Consensus */}
        {showConsensus && (
          <div className="max-w-3xl mx-auto bg-gradient-to-r from-indigo-600/95 via-purple-600/95 to-violet-700/95 backdrop-blur-sm rounded-xl p-6 shadow-lg transform transition-all duration-1000 ring-1 ring-purple-300/50 border border-purple-400/30">
            <div className="text-center">
              <p className="text-xl font-bold text-white mb-4 tracking-tight">TEAM CONSENSUS: Majority Vote!</p>
              <div className="bg-gray-800/95 backdrop-blur-sm rounded-lg p-5 mb-3 border border-purple-500/60 shadow-sm">
                <p className="text-3xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Diagnosis 'A'</p>
              </div>
              <p className="text-base text-white/90 font-medium">(2 votes for A, 1 vote for B)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => {
    const originalDataset = ["A", "B", "C", "D", "E", "F", "G", "H"];
    const samples = [
      ["A", "C", "C", "F", "G", "A", "E", "H"],
      ["B", "D", "F", "F", "A", "C", "G", "B"],
      ["E", "A", "H", "C", "D", "E", "F", "G"],
    ];
    const sampleColors = [
      "bg-gradient-to-br from-rose-500 to-pink-600",
      "bg-gradient-to-br from-violet-500 to-purple-600",
      "bg-gradient-to-br from-amber-500 to-orange-600"
    ];
    const predictions = ["Class 1", "Class 1", "Class 0"];
    const finalPrediction = "Class 1";

    return (
      <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700/60 overflow-hidden backdrop-blur-sm">
        <div className="bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 px-8 py-5 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-8 bg-white/30 rounded-full"></div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Step 4: Visual Bagging Process</h2>
              <p className="text-white/90 text-sm font-medium mt-0.5">Random samples from original dataset and aggregation of outcomes</p>
            </div>
          </div>
        </div>

        <div className="p-8 bg-gradient-to-br from-slate-900/80 via-gray-900/30 to-slate-900/20 backdrop-blur-sm">
          {/* Original Dataset */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-200 mb-4 text-center">Original Dataset</h3>
            <div className="flex justify-center gap-3 flex-wrap max-w-4xl mx-auto">
              {originalDataset.map((item, idx) => (
                <div
                  key={idx}
                  className="w-14 h-14 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white rounded-lg flex items-center justify-center font-bold text-lg shadow-md ring-1 ring-blue-300/50"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Bootstrap Samples */}
          {showSamples && (
            <div className="space-y-3 mb-6">
              <h3 className="text-lg font-semibold text-gray-200 mb-4 text-center">Random Samples (with replacement)</h3>
              {samples.map((sample, sampleIdx) => (
                <div key={sampleIdx} className="bg-gray-700/90 backdrop-blur-sm rounded-lg p-4 border border-gray-600/60 shadow-sm max-w-3xl mx-auto">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 ${sampleColors[sampleIdx]} rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md ring-1 ring-white/30`}>
                      {sampleIdx + 1}
                    </div>
                    <p className="font-semibold text-gray-200">Sample {sampleIdx + 1}</p>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {sample.map((item, idx) => (
                      <div
                        key={idx}
                        className={`w-10 h-10 ${sampleColors[sampleIdx]} text-white rounded-md flex items-center justify-center font-bold text-sm shadow-sm ring-0.5 ring-white/20`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2 font-medium">✨ Some items appear multiple times (sampling with replacement)</p>
                </div>
              ))}
            </div>
          )}

          {/* Predictions and Aggregation */}
          {showAggregation && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-200 mb-4 text-center">Individual Predictions</h3>
              <div className="grid grid-cols-3 gap-3 mb-6 max-w-3xl mx-auto">
                {predictions.map((pred, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-700/90 backdrop-blur-sm rounded-lg p-4 border border-gray-600/60 shadow-sm transform transition-all duration-500 hover:shadow-md"
                  >
                    <div className="text-center">
                      <div className={`w-12 h-12 ${sampleColors[idx]} rounded-lg flex items-center justify-center text-white font-bold text-base mx-auto mb-2 shadow-md ring-1 ring-white/30`}>
                        {idx + 1}
                      </div>
                      <p className="font-medium text-gray-300 mb-2 text-xs">Sample {idx + 1} predicts:</p>
                      <div className="bg-gradient-to-r from-indigo-900/90 via-blue-900/90 to-cyan-900/90 backdrop-blur-sm rounded-lg p-3 border border-indigo-500/60 shadow-sm">
                        <p className="text-base font-bold bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">{pred}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Final Aggregated Prediction */}
              <div className="max-w-3xl mx-auto bg-gradient-to-r from-emerald-500/95 via-teal-500/95 to-cyan-600/95 backdrop-blur-sm rounded-xl p-6 shadow-lg transform transition-all duration-1000 ring-1 ring-emerald-500/50 border border-emerald-500/30">
                <div className="text-center">
                  <p className="text-xl font-bold text-white mb-4 tracking-tight">Final Aggregated Prediction</p>
                  <div className="bg-gray-800/95 backdrop-blur-sm rounded-lg p-5 mb-3 border border-emerald-500/60 shadow-sm">
                    <p className="text-3xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">{finalPrediction}</p>
                  </div>
                  <p className="text-base text-white/90 font-medium">(2 votes for Class 1, 1 vote for Class 0)</p>
                  <div className="flex justify-center gap-2 mt-3">
                    <span className="px-3 py-1 bg-emerald-900/50 text-emerald-300 rounded-full font-medium shadow-sm text-xs">✓ Sample 1</span>
                    <span className="px-3 py-1 bg-emerald-900/50 text-emerald-300 rounded-full font-medium shadow-sm text-xs">✓ Sample 2</span>
                    <span className="px-3 py-1 bg-gray-700 text-gray-400 rounded-full font-medium shadow-sm text-xs">✗ Sample 3</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Step Content */}
      <div className="min-h-[450px]">
        {currentStep === 0 && renderStep1()}
        {currentStep === 1 && renderStep2()}
        {currentStep === 2 && renderStep3()}
        {currentStep === 3 && renderStep4()}
      </div>

      {/* Navigation */}
      <div className="bg-gray-800/95 backdrop-blur-sm rounded-xl shadow-md border border-gray-700/60 p-5">
        <div className="flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium text-sm shadow-sm border border-gray-600/60 disabled:hover:bg-gray-700"
          >
            ← Previous
          </button>

          {/* Step Indicators */}
          <div className="flex gap-2">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => goToStep(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  currentStep === index
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 scale-125 shadow-sm ring-1 ring-indigo-500"
                    : "bg-gray-600 hover:bg-gray-500"
                }`}
                title={`Step ${index + 1}`}
              />
            ))}
          </div>

          <button
            onClick={nextStep}
            disabled={currentStep === steps.length - 1}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium text-sm shadow-sm disabled:hover:from-indigo-600 disabled:hover:to-purple-600"
          >
            Next →
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 w-full bg-gray-700 rounded-full h-1.5 shadow-inner">
          <div
            className="bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-600 h-1.5 rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}

