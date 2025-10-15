import React from 'react'

interface DisplayProps {
  currentInput: string
  previousResult: string
  mode: 'DEG' | 'RAD'
  error?: string
}

export function Display({ currentInput, previousResult, mode, error }: DisplayProps) {
  return (
    <div className="w-full bg-gray-900 p-4 rounded-t-lg border-b-4 border-gray-800">
      <div className="flex justify-between items-start mb-2">
        <div className="text-xs text-green-400 font-mono uppercase tracking-wider">
          {mode}
        </div>
        {error && (
          <div className="text-xs text-red-400 font-mono uppercase tracking-wider">
            ERROR
          </div>
        )}
      </div>
      
      {previousResult && (
        <div className="text-gray-400 text-sm font-mono mb-1 min-h-[20px] overflow-x-auto whitespace-pre">
          {previousResult}
        </div>
      )}
      
      <div className="text-green-400 text-2xl font-mono font-bold text-right overflow-x-auto whitespace-pre min-h-[32px] break-all">
        {currentInput || '0'}
      </div>
    </div>
  )
}