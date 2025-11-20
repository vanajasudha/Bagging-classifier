"use client";
import React from "react";

interface Step {
  id: string;
  label: string;
  icon: string;
  description: string;
}

interface StepIndicatorProps {
  currentStep: number;
  steps: Step[];
}

export default function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 ${
                  index < currentStep
                    ? "bg-green-500 text-white shadow-lg scale-110"
                    : index === currentStep
                    ? "bg-blue-500 text-white shadow-xl scale-125 ring-4 ring-blue-200"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {index < currentStep ? "✓" : step.icon}
              </div>
              <div className="mt-2 text-center">
                <div
                  className={`text-xs font-semibold ${
                    index === currentStep ? "text-blue-600" : index < currentStep ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </div>
                {index === currentStep && (
                  <div className="text-xs text-gray-500 mt-1">{step.description}</div>
                )}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-2 rounded transition-all duration-300 ${
                  index < currentStep ? "bg-green-500" : "bg-gray-200"
                }`}
              ></div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

