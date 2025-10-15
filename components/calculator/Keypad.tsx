import React from 'react'
import { Button } from '@/components/ui/button'

interface KeypadProps {
  onButtonClick: (value: string) => void
  secondaryMode: boolean
  alphaMode: boolean
}

export function Keypad({ onButtonClick, secondaryMode, alphaMode }: KeypadProps) {
  const basicButtons = [
    ['2nd', 'MODE', 'DEL', '◄'],
    ['ALPHA', 'X,T,θ,n', 'STAT', 'Vars'],
    ['^', 'x²', ',', '('],
    ['log', 'ln', '7', '8', '9'],
    ['x⁻¹', 'sin', '4', '5', '6', '×'],
    ['√', 'cos', '1', '2', '3', '+'],
    ['tan', 'π', '0', '.', '(-)', '-'],
    ['CLEAR', 'ENTER']
  ]

  const secondaryButtons = [
    ['QUIT', 'INS', 'MEM', '►'],
    ['LINK', 'A-LOCK', 'LIST', 'DISTR'],
    ['x√', 'eˣ', 'ᵉ', '{'],
    ['10ˣ', 'e', 'U', 'V', 'W'],
    ['!', 'sin⁻¹', 'P', 'Q', 'R', '÷'],
    ['ˣ³√', 'cos⁻¹', 'S', 'T', 'U', 'Σ'],
    ['tan⁻¹', 'θ', 'V', 'W', 'X', '='],
    ['OFF', 'ANS']
  ]

  const currentButtons = secondaryMode ? secondaryButtons : basicButtons

  const getButtonVariant = (value: string) => {
    if (['2nd', 'ALPHA'].includes(value)) return secondaryMode || alphaMode ? 'default' : 'secondary'
    if (['ENTER', 'CLEAR'].includes(value)) return 'default'
    if (['DEL', '◄', 'MODE', 'QUIT', 'OFF'].includes(value)) return 'outline'
    if (['×', '÷', '+', '-', '=', '^', '√', 'log', 'ln', 'sin', 'cos', 'tan'].includes(value)) return 'secondary'
    return 'outline'
  }

  const getButtonClass = (value: string) => {
    let baseClass = "h-12 text-sm font-mono relative"
    
    if (['2nd', 'ALPHA'].includes(value)) {
      baseClass += secondaryMode || alphaMode ? " bg-blue-600 text-white hover:bg-blue-700" : ""
    }
    if (['ENTER'].includes(value)) {
      baseClass += " bg-blue-600 text-white hover:bg-blue-700 col-span-2"
    }
    if (['CLEAR'].includes(value)) {
      baseClass += " bg-red-600 text-white hover:bg-red-700 col-span-2"
    }
    if (['×', '÷', '+', '-', '=', '^', '√', 'log', 'ln', 'sin', 'cos', 'tan'].includes(value)) {
      baseClass += " bg-gray-700 text-white hover:bg-gray-600"
    }
    
    return baseClass
  }

  const getAriaLabel = (value: string) => {
    switch (value) {
      case '2nd': return 'Second function mode'
      case 'ALPHA': return 'Alpha mode'
      case 'DEL': return 'Delete'
      case '◄': return 'Cursor left'
      case 'MODE': return 'Mode'
      case 'CLEAR': return 'Clear'
      case 'ENTER': return 'Enter'
      case '×': return 'Multiply'
      case '÷': return 'Divide'
      case '√': return 'Square root'
      case 'log': return 'Logarithm base 10'
      case 'ln': return 'Natural logarithm'
      case 'sin': return 'Sine'
      case 'cos': return 'Cosine'
      case 'tan': return 'Tangent'
      case 'π': return 'Pi'
      case 'x²': return 'X squared'
      case 'x⁻¹': return 'Reciprocal'
      case '(-)': return 'Negative'
      default: return value
    }
  }

  return (
    <div className="w-full bg-gray-800 p-2 rounded-b-lg">
      {currentButtons.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1 mb-1">
          {row.map((button, colIndex) => (
            <Button
              key={`${rowIndex}-${colIndex}`}
              variant={getButtonVariant(button)}
              className={getButtonClass(button)}
              onClick={() => onButtonClick(button)}
              aria-label={getAriaLabel(button)}
            >
              <span className="text-xs leading-tight">{button}</span>
              {rowIndex === 0 && colIndex === 0 && secondaryMode && (
                <span className="absolute top-0 right-1 text-xs text-green-400">▶</span>
              )}
              {rowIndex === 1 && colIndex === 0 && alphaMode && (
                <span className="absolute top-0 right-1 text-xs text-green-400">▶</span>
              )}
            </Button>
          ))}
        </div>
      ))}
    </div>
  )
}