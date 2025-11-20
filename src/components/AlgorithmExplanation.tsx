"use client";

import React, { useState } from "react";
import VisualBaggingDemo from "./VisualBaggingDemo";

export default function AlgorithmExplanation() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const slides = [
    {
      title: "What is Bagging?",
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">
              Bootstrap Aggregating
            </h3>
            <p className="text-gray-700 mb-4">
              Imagine you&apos;re diagnosing a patient and want multiple
              doctors&apos; opinions to be more confident in your diagnosis.
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map((doctor) => (
                <div
                  key={doctor}
                  className="bg-white p-3 rounded-lg shadow-sm border text-center"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                    👨‍⚕️
                  </div>
                  <p className="text-sm font-medium">Doctor {doctor}</p>
                  <p className="text-xs text-gray-600">Different expertise</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-green-800 font-medium text-center">
                🗳️ Final Decision: Majority Vote
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "How Bootstrap Sampling Works",
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl border border-green-200">
            <h3 className="text-lg font-semibold text-green-800 mb-4">
              Creating Different Training Sets
            </h3>

            <div className="mb-6">
              <h4 className="font-medium text-gray-800 mb-3">
                Original Dataset
              </h4>
              <div className="flex gap-2 flex-wrap">
                {["A", "B", "C", "D", "E", "F", "G", "H"].map((item) => (
                  <div
                    key={item}
                    className="w-10 h-10 bg-blue-500 text-white rounded-lg flex items-center justify-center font-semibold"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {[1, 2, 3].map((set) => (
                <div key={set} className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="font-medium text-gray-800 mb-2">
                    Bootstrap Sample {set}
                  </h4>
                  <div className="flex gap-2 flex-wrap">
                    {[
                      ["A", "C", "C", "F", "G", "A", "E", "H"],
                      ["B", "D", "F", "F", "A", "C", "G", "B"],
                      ["E", "A", "H", "C", "D", "E", "F", "G"],
                    ][set - 1].map((item, idx) => (
                      <div
                        key={idx}
                        className={`w-8 h-8 ${
                          ["bg-red-400", "bg-purple-400", "bg-orange-400"][
                            set - 1
                          ]
                        } text-white rounded flex items-center justify-center text-sm font-semibold`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    ✨ Sampling with replacement - some items appear multiple
                    times!
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Training Multiple Models",
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
            <h3 className="text-lg font-semibold text-purple-800 mb-4">
              Each Model Learns Differently
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  name: "Model 1",
                  accuracy: "85%",
                  color: "bg-red-500",
                  specialty: "Linear patterns",
                },
                {
                  name: "Model 2",
                  accuracy: "82%",
                  color: "bg-purple-500",
                  specialty: "Curved boundaries",
                },
                {
                  name: "Model 3",
                  accuracy: "88%",
                  color: "bg-orange-500",
                  specialty: "Complex regions",
                },
              ].map((model, idx) => (
                <div
                  key={idx}
                  className="bg-white p-4 rounded-lg shadow-sm border"
                >
                  <div
                    className={`w-full h-20 ${model.color} rounded-lg mb-3 flex items-center justify-center text-white font-bold text-lg`}
                  >
                    🤖
                  </div>
                  <h4 className="font-semibold text-gray-800">{model.name}</h4>
                  <p className="text-sm text-gray-600 mb-1">
                    Accuracy: {model.accuracy}
                  </p>
                  <p className="text-xs text-gray-500">{model.specialty}</p>

                  <div className="mt-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${model.color} h-2 rounded-full transition-all duration-1000`}
                        style={{ width: model.accuracy }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-yellow-800 text-center font-medium">
                💡 Each model sees different patterns in the data!
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Voting & Final Prediction",
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-xl border border-orange-200">
            <h3 className="text-lg font-semibold text-orange-800 mb-4">
              Democratic Decision Making
            </h3>

            <div className="mb-6">
              <h4 className="font-medium text-gray-800 mb-3">
                New Data Point to Classify
              </h4>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-center">
                <div className="w-16 h-16 bg-gray-300 rounded-full mx-auto mb-2 flex items-center justify-center text-2xl">
                  ❓
                </div>
                <p className="font-medium">Unknown Sample</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <h4 className="font-medium text-gray-800">
                Individual Predictions
              </h4>
              {[
                {
                  model: "Model 1",
                  prediction: "Class A",
                  confidence: "75%",
                  color: "bg-red-100 border-red-300",
                },
                {
                  model: "Model 2",
                  prediction: "Class A",
                  confidence: "68%",
                  color: "bg-red-100 border-red-300",
                },
                {
                  model: "Model 3",
                  prediction: "Class B",
                  confidence: "82%",
                  color: "bg-blue-100 border-blue-300",
                },
              ].map((pred, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border ${pred.color}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{pred.model}</span>
                    <span className="text-sm">
                      Confidence: {pred.confidence}
                    </span>
                  </div>
                  <p className="text-lg font-bold mt-1">
                    Predicts: {pred.prediction}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-green-100 p-4 rounded-lg border border-green-300">
              <h4 className="font-bold text-green-800 text-center mb-2">
                🏆 Final Ensemble Prediction
              </h4>
              <div className="text-center">
                <p className="text-xl font-bold text-green-800">Class A</p>
                <p className="text-sm text-green-700">
                  2 out of 3 votes (67% consensus)
                </p>
                <div className="flex justify-center gap-2 mt-2">
                  <span className="px-3 py-1 bg-green-200 rounded-full text-sm">
                    ✓ Vote 1
                  </span>
                  <span className="px-3 py-1 bg-green-200 rounded-full text-sm">
                    ✓ Vote 2
                  </span>
                  <span className="px-3 py-1 bg-gray-200 rounded-full text-sm">
                    ✗ Vote 3
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Why Bagging Works",
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 p-6 rounded-xl border border-cyan-200">
            <h3 className="text-lg font-semibold text-cyan-800 mb-4">
              The Power of Ensemble
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                    🎯 Reduces Overfitting
                  </h4>
                  <p className="text-sm text-gray-600">
                    Individual models might memorize training data, but ensemble
                    averages out these mistakes
                  </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                    📊 Improves Stability
                  </h4>
                  <p className="text-sm text-gray-600">
                    Small changes in data won&apos;t dramatically affect the
                    final prediction
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                    ⚖️ Balances Errors
                  </h4>
                  <p className="text-sm text-gray-600">
                    Different models make different mistakes, canceling each
                    other out
                  </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                    🚀 Better Performance
                  </h4>
                  <p className="text-sm text-gray-600">
                    Often outperforms any single model in the ensemble
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-green-100 to-blue-100 rounded-lg border border-green-300">
              <h4 className="font-bold text-center text-gray-800 mb-2">
                📈 Performance Comparison
              </h4>
              <div className="flex justify-around items-end h-20">
                {[
                  { label: "Single Model", height: "40%", color: "bg-red-400" },
                  { label: "Bagging", height: "75%", color: "bg-green-500" },
                ].map((bar, idx) => (
                  <div key={idx} className="text-center">
                    <div
                      className={`w-16 ${bar.color} rounded-t transition-all duration-1000 mx-auto`}
                      style={{ height: bar.height }}
                    ></div>
                    <p className="text-xs font-medium mt-1">{bar.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentSlide(currentSlide + 1);
        setIsAnimating(false);
      }, 150);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentSlide(currentSlide - 1);
        setIsAnimating(false);
      }, 150);
    }
  };

  const goToSlide = (index: number) => {
    if (index !== currentSlide) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentSlide(index);
        setIsAnimating(false);
      }, 150);
    }
  };

  return (
    <div className="space-y-6">
      {/* Visual Interactive Demo - Primary Content */}
      <div className="mb-6">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            🎬 Interactive Visual Demonstration
          </h2>
          <p className="text-gray-600">
            Watch bagging in action with animated visuals. Click through the steps to see how it works.
          </p>
        </div>
        <VisualBaggingDemo />
      </div>

      {/* Traditional Slides - Secondary Reference */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-bold text-gray-800">
              Detailed Explanation (Optional)
            </h2>
            <span className="text-sm text-gray-600">
              {currentSlide + 1} of {slides.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="p-6 min-h-[400px]">
          <div
            className={`transition-opacity duration-150 ${
              isAnimating ? "opacity-0" : "opacity-100"
            }`}
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
              {slides[currentSlide].title}
            </h3>
            {slides[currentSlide].content}
          </div>
        </div>

      {/* Navigation */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ← Previous
          </button>

          {/* Slide Indicators */}
          <div className="flex gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  currentSlide === index
                    ? "bg-blue-500"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            disabled={currentSlide === slides.length - 1}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next →
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
