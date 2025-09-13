import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
  variant?: 'default' | 'filled'
}

export default function Input({
  label,
  error,
  icon,
  variant = 'default',
  className = '',
  ...props
}: InputProps) {
  const baseClasses = `
    w-full px-4 py-3 rounded-xl border transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
    disabled:opacity-50 disabled:cursor-not-allowed
  `

  const variants = {
    default: `
      bg-white dark:bg-gray-800 
      border-gray-300 dark:border-gray-600 
      text-gray-900 dark:text-white
      placeholder-gray-500 dark:placeholder-gray-400
      hover:border-gray-400 dark:hover:border-gray-500
    `,
    filled: `
      bg-gray-50 dark:bg-gray-700 
      border-transparent 
      text-gray-900 dark:text-white
      placeholder-gray-500 dark:placeholder-gray-400
      hover:bg-gray-100 dark:hover:bg-gray-600
    `
  }

  const inputClasses = `${baseClasses} ${variants[variant]} ${icon ? 'pl-12' : ''} ${className}`.replace(/\s+/g, ' ').trim()

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <input
          className={inputClasses}
          {...props}
        />
      </div>
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  )
}
