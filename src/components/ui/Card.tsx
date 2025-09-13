import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export default function Card({ 
  children, 
  className = '', 
  hover = false,
  padding = 'md'
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  }

  const baseClasses = `
    bg-white dark:bg-gray-800 
    rounded-2xl 
    border border-gray-200 dark:border-gray-700 
    shadow-sm 
    transition-all duration-200
    ${hover ? 'hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600' : ''}
    ${paddingClasses[padding]}
    ${className}
  `

  return (
    <div className={baseClasses.replace(/\s+/g, ' ').trim()}>
      {children}
    </div>
  )
}
