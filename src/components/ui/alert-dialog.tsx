'use client'

import React from 'react'

interface AlertDialogProps {
  children: React.ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const AlertDialog: React.FC<AlertDialogProps> = ({ children, open, onOpenChange }) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
      <div className="relative z-50 grid w-full max-w-lg gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg">
        {children}
      </div>
    </div>
  )
}

interface AlertDialogContentProps {
  children: React.ReactNode
}

export const AlertDialogContent: React.FC<AlertDialogContentProps> = ({ children }) => {
  return <div>{children}</div>
}

interface AlertDialogHeaderProps {
  children: React.ReactNode
}

export const AlertDialogHeader: React.FC<AlertDialogHeaderProps> = ({ children }) => {
  return <div className="flex flex-col space-y-2 text-center sm:text-left">{children}</div>
}

interface AlertDialogTitleProps {
  children: React.ReactNode
}

export const AlertDialogTitle: React.FC<AlertDialogTitleProps> = ({ children }) => {
  return <h2 className="text-lg font-semibold">{children}</h2>
}

interface AlertDialogDescriptionProps {
  children: React.ReactNode
}

export const AlertDialogDescription: React.FC<AlertDialogDescriptionProps> = ({ children }) => {
  return <p className="text-sm text-muted-foreground">{children}</p>
}

interface AlertDialogFooterProps {
  children: React.ReactNode
}

export const AlertDialogFooter: React.FC<AlertDialogFooterProps> = ({ children }) => {
  return <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">{children}</div>
}

interface AlertDialogActionProps {
  children: React.ReactNode
  onClick: () => void
  className?: string
  disabled?: boolean
}

export const AlertDialogAction: React.FC<AlertDialogActionProps> = ({ children, onClick, className = '', disabled = false }) => {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

interface AlertDialogCancelProps {
  children: React.ReactNode
  onClick: () => void
  className?: string
}

export const AlertDialogCancel: React.FC<AlertDialogCancelProps> = ({ children, onClick, className = '' }) => {
  return (
    <button
      className={`mt-2 inline-flex items-center justify-center rounded-md border border-input bg-background text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 sm:mt-0 ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}