import React from "react";

const LoadingIndicator = () => {
  return (
    <div
      className="fixed inset-0 bg-background backdrop-blur-xs flex items-center justify-center"
      style={{ height: "100vh" }}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          {/* Animated Drops */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            <div
              className="w-2 h-6 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: "0s", animationDuration: "0.8s" }}
            ></div>
            <div
              className="w-2 h-6 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: "0.2s", animationDuration: "0.8s" }}
            ></div>
            <div
              className="w-2 h-6 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: "0.4s", animationDuration: "0.8s" }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingIndicator;
