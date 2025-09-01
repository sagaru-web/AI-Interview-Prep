import React, { useState } from 'react';
import { WandIcon } from './Icons';

interface ProblemSolverFormProps {
  onSubmit: (problem: string, language: string) => void;
  isLoading: boolean;
}

const LANGUAGES = ['JavaScript', 'Python', 'Java', 'C++', 'TypeScript', 'Go', 'Rust', 'SQL'];

const ProblemSolverForm: React.FC<ProblemSolverFormProps> = ({ onSubmit, isLoading }) => {
  const [problem, setProblem] = useState('');
  const [language, setLanguage] = useState('JavaScript');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(problem, language);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="problemDescription" className="block text-sm font-medium text-base-content dark:text-dark-content mb-1">
          Technical Problem
        </label>
        <textarea
          id="problemDescription"
          rows={8}
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="e.g., Write a function to find the factorial of a number."
          required
          disabled={isLoading}
          className="w-full px-4 py-2 bg-base-100 dark:bg-dark-base-100 border border-base-300 dark:border-dark-base-300 rounded-md shadow-sm focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary transition duration-150 ease-in-out disabled:opacity-50"
        />
      </div>
       <div>
        <label htmlFor="language" className="block text-sm font-medium text-base-content dark:text-dark-content mb-1">
          Language
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={isLoading}
          className="w-full px-4 py-2 bg-base-100 dark:bg-dark-base-100 border border-base-300 dark:border-dark-base-300 rounded-md shadow-sm focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary transition duration-150 ease-in-out disabled:opacity-50"
        >
          {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
        </select>
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading || !problem.trim()}
          className="inline-flex items-center gap-2 px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary dark:bg-dark-primary hover:bg-primary-focus dark:hover:bg-dark-primary-focus focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-150 ease-in-out"
        >
          <WandIcon className="w-5 h-5" />
          {isLoading ? 'Solving...' : 'Generate Solution'}
        </button>
      </div>
    </form>
  );
};

export default ProblemSolverForm;