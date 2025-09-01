
import React from 'react';
import { NeuralSparkIcon, SunIcon, MoonIcon } from './Icons';

type Theme = 'light' | 'dark';

interface HeaderProps {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

const Header: React.FC<HeaderProps> = ({ theme, setTheme }) => {
    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

  return (
    <header className="bg-base-100 dark:bg-dark-base-100 shadow-md sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <NeuralSparkIcon className="h-8 w-8 text-primary dark:text-dark-primary" />
            <h1 className="ml-3 text-xl sm:text-2xl font-bold text-base-content dark:text-dark-content">
              AI Interview Prep
            </h1>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-base-content dark:text-dark-content hover:bg-base-200 dark:hover:bg-dark-base-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-dark-primary"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;