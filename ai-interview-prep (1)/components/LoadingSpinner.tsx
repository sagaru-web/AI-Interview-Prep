
import React from 'react';

const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-base-100 dark:bg-dark-base-100 rounded-lg shadow-lg">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand-primary"></div>
      <p className="mt-4 text-lg font-semibold text-base-content dark:text-dark-content">{message}</p>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">This may take a moment...</p>
    </div>
  );
};

export default LoadingSpinner;
