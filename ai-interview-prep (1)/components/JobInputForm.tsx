import React from 'react';
import { WandIcon } from './Icons';

interface JobInputFormProps {
  jobRole: string;
  setJobRole: (role: string) => void;
  jobDescription: string;
  setJobDescription: (desc: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

const JobInputForm: React.FC<JobInputFormProps> = ({ jobRole, setJobRole, jobDescription, setJobDescription, onSubmit, isLoading }) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label htmlFor="jobRole" className="block text-sm font-medium text-base-content dark:text-dark-content mb-1">
          Job Role
        </label>
        <input
          id="jobRole"
          type="text"
          value={jobRole}
          onChange={(e) => setJobRole(e.target.value)}
          placeholder="e.g., Senior Frontend Developer"
          required
          disabled={isLoading}
          className="w-full px-4 py-2 bg-base-100 dark:bg-dark-base-100 border border-base-300 dark:border-dark-base-300 rounded-md shadow-sm focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary transition duration-150 ease-in-out disabled:opacity-50"
        />
      </div>
      <div>
        <label htmlFor="jobDescription" className="block text-sm font-medium text-base-content dark:text-dark-content mb-1">
          Job Description
        </label>
        <textarea
          id="jobDescription"
          rows={10}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the full job description here..."
          required
          disabled={isLoading}
          className="w-full px-4 py-2 bg-base-100 dark:bg-dark-base-100 border border-base-300 dark:border-dark-base-300 rounded-md shadow-sm focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary transition duration-150 ease-in-out disabled:opacity-50"
        />
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading || !jobRole.trim() || !jobDescription.trim()}
          className="inline-flex items-center gap-2 px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary dark:bg-dark-primary hover:bg-primary-focus dark:hover:bg-dark-primary-focus focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-150 ease-in-out"
        >
          <WandIcon className="w-5 h-5"/>
          {isLoading ? 'Generating...' : 'Generate Questions'}
        </button>
      </div>
    </form>
  );
};

export default JobInputForm;