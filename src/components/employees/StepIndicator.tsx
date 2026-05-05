import React from 'react';

interface StepInfo {
  number: number;
  title: string;
  description: string;
  icon: string;
}

interface StepIndicatorProps {
  steps: StepInfo[];
  currentStep: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStep }) => {
  return (
    <div className="flex items-center justify-center space-x-8 mb-6">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`
                w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium transition-colors
                ${step.number === currentStep
                  ? 'bg-primary text-primary-foreground'
                  : step.number < currentStep
                  ? 'bg-green-500 text-white'
                  : 'bg-secondary text-secondary-foreground'
                }
              `}
            >
              {step.number < currentStep ? (
                <i className="pi pi-check" />
              ) : (
                <i className={step.icon} />
              )}
            </div>
            <div className="mt-2 text-center">
              <div className="text-sm font-medium">{step.title}</div>
              <div className="text-xs text-secondary-foreground">{step.description}</div>
            </div>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`
                w-16 h-0.5 mx-4 transition-colors
                ${step.number < currentStep ? 'bg-green-500' : 'bg-secondary'}
              `}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;