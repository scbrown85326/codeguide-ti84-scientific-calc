import React, { useReducer, useCallback, useEffect } from 'react'
import { Display } from './Display'
import { Keypad } from './Keypad'
import { evaluateExpression, formatResult } from '@/lib/calculation'

/**
 * Saves calculation to the database history
 */
async function saveCalculationToHistory(expression: string, result: string, mode: 'DEG' | 'RAD') {
  try {
    const response = await fetch('/api/history', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expression,
        result,
        mode,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to save calculation')
    }
  } catch (error) {
    // Silently fail for now - the calculator should still work even if saving fails
    console.error('Failed to save calculation to history:', error)
  }
}

interface CalculatorState {
  currentInput: string
  previousResult: string
  displayValue: string
  operation: string | null
  memory: number
  mode: 'DEG' | 'RAD'
  history: Array<{ expression: string; result: string; timestamp: Date }>
  error: string | null
  secondaryMode: boolean
  alphaMode: boolean
  waitingForOperand: boolean
  lastResult: number | null
}

type CalculatorAction =
  | { type: 'INPUT_NUMBER'; payload: string }
  | { type: 'INPUT_OPERATOR'; payload: string }
  | { type: 'CALCULATE' }
  | { type: 'CLEAR' }
  | { type: 'CLEAR_ENTRY' }
  | { type: 'DELETE' }
  | { type: 'TOGGLE_SECONDARY' }
  | { type: 'TOGGLE_ALPHA' }
  | { type: 'TOGGLE_MODE' }
  | { type: 'MEMORY_STORE' }
  | { type: 'MEMORY_RECALL' }
  | { type: 'MEMORY_CLEAR' }
  | { type: 'MEMORY_ADD' }
  | { type: 'MEMORY_SUBTRACT' }
  | { type: 'INPUT_FUNCTION'; payload: string }
  | { type: 'INPUT_CONSTANT'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_RESULT'; payload: { expression: string; result: string } }
  | { type: 'RESET_CALCULATION' }

const initialState: CalculatorState = {
  currentInput: '',
  previousResult: '',
  displayValue: '0',
  operation: null,
  memory: 0,
  mode: 'DEG',
  history: [],
  error: null,
  secondaryMode: false,
  alphaMode: false,
  waitingForOperand: false,
  lastResult: null,
}

function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'INPUT_NUMBER': {
      let newInput = state.currentInput
      let newDisplayValue = state.displayValue
      
      if (state.waitingForOperand) {
        newInput = action.payload
        newDisplayValue = action.payload
      } else {
        newInput = state.currentInput + action.payload
        newDisplayValue = state.displayValue === '0' ? action.payload : state.displayValue + action.payload
      }
      
      return {
        ...state,
        currentInput: newInput,
        displayValue: newDisplayValue,
        waitingForOperand: false,
        error: null,
      }
    }

    case 'INPUT_OPERATOR': {
      let newInput = state.currentInput
      const operator = action.payload
      
      if (state.waitingForOperand && state.operation !== '=') {
        newInput = state.lastResult?.toString() + ` ${operator} `
      } else if (state.currentInput && !state.waitingForOperand) {
        newInput = state.currentInput + ` ${operator} `
      } else if (state.lastResult !== null) {
        newInput = state.lastResult.toString() + ` ${operator} `
      }
      
      return {
        ...state,
        currentInput: newInput,
        displayValue: state.displayValue,
        operation: operator,
        waitingForOperand: true,
        error: null,
      }
    }

    case 'INPUT_FUNCTION': {
      const functionName = action.payload
      let newInput = state.currentInput
      
      if (state.waitingForOperand || !state.currentInput) {
        newInput = functionName + '('
      } else {
        newInput = state.currentInput + functionName + '('
      }
      
      return {
        ...state,
        currentInput: newInput,
        displayValue: newInput,
        waitingForOperand: false,
        error: null,
      }
    }

    case 'INPUT_CONSTANT': {
      let newInput = state.currentInput
      let newDisplayValue = state.displayValue
      
      if (state.waitingForOperand || !state.currentInput) {
        newInput = action.payload
        newDisplayValue = action.payload
      } else {
        newInput = state.currentInput + action.payload
        newDisplayValue = state.displayValue + action.payload
      }
      
      return {
        ...state,
        currentInput: newInput,
        displayValue: newDisplayValue,
        waitingForOperand: false,
        error: null,
      }
    }

    case 'CALCULATE': {
      if (!state.currentInput && state.lastResult === null) {
        return state
      }
      
      let expressionToEvaluate = state.currentInput
      
      if (state.waitingForOperand && state.operation && state.lastResult !== null) {
        expressionToEvaluate = state.lastResult.toString() + ` ${state.operation}`
      }
      
      if (!expressionToEvaluate) return state
      
      try {
        const result = evaluateExpression(expressionToEvaluate, state.mode)
        const formattedResult = formatResult(result)
        
        const historyEntry = {
          expression: expressionToEvaluate,
          result: formattedResult,
          timestamp: new Date(),
        }
        
        // Save to database asynchronously
        saveCalculationToHistory(expressionToEvaluate, formattedResult, state.mode).catch(error => {
          console.error('Failed to save calculation to history:', error)
        })
        
        return {
          ...state,
          previousResult: expressionToEvaluate,
          currentInput: formattedResult,
          displayValue: formattedResult,
          operation: '=',
          waitingForOperand: true,
          lastResult: result,
          history: [...state.history, historyEntry],
          error: null,
        }
      } catch (error) {
        return {
          ...state,
          error: error instanceof Error ? error.message : 'Calculation error',
        }
      }
    }

    case 'CLEAR':
      return {
        ...state,
        currentInput: '',
        previousResult: '',
        displayValue: '0',
        operation: null,
        waitingForOperand: false,
        error: null,
      }

    case 'CLEAR_ENTRY':
      return {
        ...state,
        currentInput: '',
        displayValue: '0',
        waitingForOperand: false,
        error: null,
      }

    case 'DELETE': {
      if (state.currentInput.length === 0) return state
      
      const newInput = state.currentInput.slice(0, -1)
      const newDisplayValue = newInput || '0'
      
      return {
        ...state,
        currentInput: newInput,
        displayValue: newDisplayValue,
        error: null,
      }
    }

    case 'TOGGLE_SECONDARY':
      return {
        ...state,
        secondaryMode: !state.secondaryMode,
        alphaMode: false,
      }

    case 'TOGGLE_ALPHA':
      return {
        ...state,
        alphaMode: !state.alphaMode,
        secondaryMode: false,
      }

    case 'TOGGLE_MODE':
      return {
        ...state,
        mode: state.mode === 'DEG' ? 'RAD' : 'DEG',
      }

    case 'MEMORY_STORE': {
      const valueToStore = parseFloat(state.displayValue) || 0
      return {
        ...state,
        memory: valueToStore,
      }
    }

    case 'MEMORY_RECALL':
      return {
        ...state,
        currentInput: state.currentInput + state.memory.toString(),
        displayValue: state.memory.toString(),
        waitingForOperand: false,
        error: null,
      }

    case 'MEMORY_CLEAR':
      return {
        ...state,
        memory: 0,
      }

    case 'MEMORY_ADD': {
      const valueToAdd = parseFloat(state.displayValue) || 0
      return {
        ...state,
        memory: state.memory + valueToAdd,
      }
    }

    case 'MEMORY_SUBTRACT': {
      const valueToSubtract = parseFloat(state.displayValue) || 0
      return {
        ...state,
        memory: state.memory - valueToSubtract,
      }
    }

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      }

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      }

    case 'SET_RESULT':
      return {
        ...state,
        previousResult: action.payload.expression,
        displayValue: action.payload.result,
        currentInput: action.payload.result,
        waitingForOperand: true,
        error: null,
      }

    case 'RESET_CALCULATION':
      return {
        ...state,
        currentInput: '',
        previousResult: '',
        displayValue: '0',
        operation: null,
        waitingForOperand: false,
        error: null,
      }

    default:
      return state
  }
}

export function Calculator() {
  const [state, dispatch] = useReducer(calculatorReducer, initialState)

  // Keyboard support
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      event.preventDefault()
      
      const key = event.key
      
      // Clear secondary/alpha modes when keyboard is used
      if (state.secondaryMode || state.alphaMode) {
        dispatch({ type: 'TOGGLE_SECONDARY' })
        dispatch({ type: 'TOGGLE_ALPHA' })
      }

      switch (key) {
        // Numbers and decimal
        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
        case '.':
          dispatch({ type: 'INPUT_NUMBER', payload: key })
          break

        // Basic operators
        case '+':
        case '-':
        case '*':
        case '/':
          dispatch({ type: 'INPUT_OPERATOR', payload: key })
          break

        // Enter/Equals for calculation
        case 'Enter':
        case '=':
          dispatch({ type: 'CALCULATE' })
          break

        // Escape for clear
        case 'Escape':
          dispatch({ type: 'CLEAR' })
          break

        // Backspace for delete
        case 'Backspace':
          dispatch({ type: 'DELETE' })
          break

        // Parentheses
        case '(':
        case ')':
          dispatch({ type: 'INPUT_NUMBER', payload: key })
          break

        // Scientific functions
        case 's':
        case 'S':
          if (event.ctrlKey || event.metaKey) {
            dispatch({ type: 'INPUT_FUNCTION', payload: 'sin' })
          }
          break
        case 'c':
        case 'C':
          if (event.ctrlKey || event.metaKey) {
            dispatch({ type: 'INPUT_FUNCTION', payload: 'cos' })
          } else {
            dispatch({ type: 'CLEAR' })
          }
          break
        case 't':
        case 'T':
          if (event.ctrlKey || event.metaKey) {
            dispatch({ type: 'INPUT_FUNCTION', payload: 'tan' })
          }
          break

        // Constants
        case 'p':
        case 'P':
          if (event.ctrlKey || event.metaKey) {
            dispatch({ type: 'INPUT_CONSTANT', payload: 'pi' })
          }
          break

        // Power
        case '^':
          dispatch({ type: 'INPUT_OPERATOR', payload: '^' })
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [state.secondaryMode, state.alphaMode])

  const handleButtonClick = useCallback((value: string) => {
    // Clear secondary/alpha modes when most buttons are pressed
    if (!['2nd', 'ALPHA'].includes(value) && (state.secondaryMode || state.alphaMode)) {
      dispatch({ type: 'TOGGLE_SECONDARY' })
      dispatch({ type: 'TOGGLE_ALPHA' })
    }

    switch (value) {
      // Numbers
      case '0':
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
      case '.':
        dispatch({ type: 'INPUT_NUMBER', payload: value })
        break

      // Basic operators
      case '+':
      case '-':
      case '×':
      case '÷':
        const operator = value === '×' ? '*' : value === '÷' ? '/' : value
        dispatch({ type: 'INPUT_OPERATOR', payload: operator })
        break

      // Special operators
      case '^':
        dispatch({ type: 'INPUT_OPERATOR', payload: '^' })
        break

      // Functions
      case 'sin':
      case 'cos':
      case 'tan':
      case 'log':
      case 'ln':
      case '√':
        dispatch({ type: 'INPUT_FUNCTION', payload: value })
        break

      case 'x²':
        dispatch({ type: 'INPUT_FUNCTION', payload: 'sqrt' })
        break

      case 'x⁻¹':
        dispatch({ type: 'INPUT_OPERATOR', payload: '1/' })
        break

      // Constants
      case 'π':
        dispatch({ type: 'INPUT_CONSTANT', payload: 'pi' })
        break

      // Control buttons
      case 'ENTER':
      case '=':
        dispatch({ type: 'CALCULATE' })
        break

      case 'CLEAR':
        dispatch({ type: 'CLEAR' })
        break

      case 'DEL':
        dispatch({ type: 'DELETE' })
        break

      case '◄':
        dispatch({ type: 'DELETE' })
        break

      // Mode buttons
      case '2nd':
        dispatch({ type: 'TOGGLE_SECONDARY' })
        break

      case 'ALPHA':
        dispatch({ type: 'TOGGLE_ALPHA' })
        break

      case 'MODE':
        dispatch({ type: 'TOGGLE_MODE' })
        break

      // Memory operations
      case 'MEM':
        dispatch({ type: 'MEMORY_STORE' })
        break

      // Parentheses
      case '(':
      case ')':
        dispatch({ type: 'INPUT_NUMBER', payload: value })
        break

      // Negative sign
      case '(-)':
        dispatch({ type: 'INPUT_NUMBER', payload: '-' })
        break

      default:
        // Handle any other buttons
        dispatch({ type: 'INPUT_NUMBER', payload: value })
        break
    }
  }, [state.secondaryMode, state.alphaMode])

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-gray-900 rounded-lg shadow-2xl overflow-hidden border border-gray-700">
        <Display
          currentInput={state.displayValue}
          previousResult={state.previousResult}
          mode={state.mode}
          error={state.error || undefined}
        />
        <Keypad
          onButtonClick={handleButtonClick}
          secondaryMode={state.secondaryMode}
          alphaMode={state.alphaMode}
        />
        
        {/* Memory indicator */}
        {state.memory !== 0 && (
          <div className="bg-gray-800 px-4 py-1 text-xs text-green-400 font-mono">
            M: {state.memory}
          </div>
        )}
      </div>
      
      {/* Keyboard shortcuts help */}
      <div className="mt-2 text-xs text-gray-500 text-center">
        <span className="hidden sm:inline">
          Keyboard: 0-9, +, -, *, /, Enter (=), Esc (Clear), Backspace, (), ^ | 
          Ctrl+S (sin), Ctrl+C (cos), Ctrl+T (tan), Ctrl+P (π)
        </span>
        <span className="sm:hidden">
          Touch enabled
        </span>
      </div>
    </div>
  )
}