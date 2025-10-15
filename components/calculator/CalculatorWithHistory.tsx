import React, { useState, useCallback } from 'react'
import { Calculator } from './Calculator'
import { HistoryPanel } from './HistoryPanel'
import { Button } from '@/components/ui/button'
import { History } from 'lucide-react'

export function CalculatorWithHistory() {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [calculatorKey, setCalculatorKey] = useState(0)

  const handleSelectHistory = useCallback((expression: string, result: string) => {
    // Force a re-render of the calculator to reset its state
    setCalculatorKey(prev => prev + 1)
    setIsHistoryOpen(false)
  }, [])

  const toggleHistory = useCallback(() => {
    setIsHistoryOpen(prev => !prev)
  }, [])

  return (
    <div className="flex h-full">
      {/* Main Calculator */}
      <div className={`flex-1 transition-all duration-300 ${isHistoryOpen ? 'pr-0' : 'pr-4'}`}>
        <div className="max-w-md mx-auto">
          {/* History Toggle Button */}
          <div className="flex justify-end mb-4">
            <Button
              variant={isHistoryOpen ? 'default' : 'outline'}
              onClick={toggleHistory}
              className="flex items-center gap-2"
            >
              <History className="h-4 w-4" />
              {isHistoryOpen ? 'Hide History' : 'Show History'}
            </Button>
          </div>
          
          {/* Calculator */}
          <Calculator key={calculatorKey} />
        </div>
      </div>

      {/* History Panel */}
      {isHistoryOpen && (
        <div className="transition-all duration-300">
          <HistoryPanel
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            onSelectHistory={handleSelectHistory}
          />
        </div>
      )}
    </div>
  )
}