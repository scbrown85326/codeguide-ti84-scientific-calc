import { evaluate, parse, MathNode } from 'mathjs'

export type AngleMode = 'DEG' | 'RAD'

/**
 * Sanitizes input expression to prevent injection attacks
 */
function sanitizeExpression(expression: string): string {
  // Remove any potentially dangerous characters
  return expression
    .replace(/[^0-9+\-*/().^sqrtsincotanlnlogpi\s]/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Validates the mathematical expression
 */
function validateExpression(expression: string): { isValid: boolean; error?: string } {
  if (!expression || expression.trim().length === 0) {
    return { isValid: false, error: 'Empty expression' }
  }

  try {
    const node = parse(expression)
    
    // Check for unsupported functions
    const unsupportedFunctions = ['eval', 'Function', 'constructor']
    const expressionStr = expression.toLowerCase()
    
    for (const func of unsupportedFunctions) {
      if (expressionStr.includes(func)) {
        return { isValid: false, error: `Unsupported function: ${func}` }
      }
    }
    
    return { isValid: true }
  } catch (error) {
    return { 
      isValid: false, 
      error: error instanceof Error ? error.message : 'Invalid expression' 
    }
  }
}

/**
 * Converts angle from degrees to radians
 */
function degToRad(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Converts angle from radians to degrees
 */
function radToDeg(radians: number): number {
  return radians * (180 / Math.PI)
}

/**
 * Custom trigonometric functions that respect angle mode
 */
function createTrigFunctions(angleMode: AngleMode) {
  return {
    sin: (x: number) => {
      const angle = angleMode === 'DEG' ? degToRad(x) : x
      return Math.sin(angle)
    },
    cos: (x: number) => {
      const angle = angleMode === 'DEG' ? degToRad(x) : x
      return Math.cos(angle)
    },
    tan: (x: number) => {
      const angle = angleMode === 'DEG' ? degToRad(x) : x
      return Math.tan(angle)
    },
    asin: (x: number) => {
      const result = Math.asin(x)
      return angleMode === 'DEG' ? radToDeg(result) : result
    },
    acos: (x: number) => {
      const result = Math.acos(x)
      return angleMode === 'DEG' ? radToDeg(result) : result
    },
    atan: (x: number) => {
      const result = Math.atan(x)
      return angleMode === 'DEG' ? radToDeg(result) : result
    }
  }
}

/**
 * Evaluates a mathematical expression with proper error handling
 */
export function evaluateExpression(expression: string, angleMode: AngleMode = 'DEG'): number {
  try {
    // Sanitize and validate input
    const sanitizedExpression = sanitizeExpression(expression)
    const validation = validateExpression(sanitizedExpression)
    
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid expression')
    }

    // Create custom scope with trigonometric functions
    const trigFunctions = createTrigFunctions(angleMode)
    
    const scope = {
      ...trigFunctions,
      pi: Math.PI,
      e: Math.E,
      sqrt: Math.sqrt,
      log: Math.log10,
      ln: Math.log,
      abs: Math.abs,
      ceil: Math.ceil,
      floor: Math.floor,
      round: Math.round,
      exp: Math.exp
    }

    // Replace common calculator syntax with mathjs syntax
    let processedExpression = sanitizedExpression
      .replace(/\^/g, '**') // Power operator
      .replace(/pi/gi, 'pi')
      .replace(/e(?![a-z])/gi, 'e')

    // Handle reciprocal (1/x) pattern
    processedExpression = processedExpression.replace(/1\/\s*([^(]+?)(?=\s*[+\-*/]|$)/g, '1/($1)')

    // Evaluate using mathjs
    const result = evaluate(processedExpression, scope)
    
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('Invalid result')
    }

    return result
  } catch (error) {
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('Division by zero')) {
        throw new Error('Division by zero')
      }
      if (error.message.includes('Domain error')) {
        throw new Error('Domain error')
      }
      if (error.message.includes('Undefined symbol')) {
        throw new Error('Invalid function or symbol')
      }
      if (error.message.includes('Unexpected end of expression')) {
        throw new Error('Incomplete expression')
      }
    }
    
    throw new Error(error instanceof Error ? error.message : 'Calculation error')
  }
}

/**
 * Formats the result for display with appropriate precision
 */
export function formatResult(result: number): string {
  // Handle special cases
  if (!isFinite(result)) {
    return result > 0 ? 'Infinity' : '-Infinity'
  }
  
  if (Math.abs(result) < 1e-10 && result !== 0) {
    // Very small numbers - use scientific notation
    return result.toExponential(6)
  }
  
  if (Math.abs(result) >= 1e10) {
    // Very large numbers - use scientific notation
    return result.toExponential(6)
  }
  
  // Check if result is close to an integer
  const tolerance = 1e-10
  const rounded = Math.round(result)
  if (Math.abs(result - rounded) < tolerance) {
    return rounded.toString()
  }
  
  // For normal numbers, limit decimal places
  if (Math.abs(result) < 1e-3) {
    // Small numbers show more precision
    return result.toFixed(8).replace(/\.?0+$/, '')
  }
  
  // Regular numbers
  return result.toFixed(6).replace(/\.?0+$/, '')
}

/**
 * Checks if an expression is a valid mathematical expression
 */
export function isValidExpression(expression: string): boolean {
  try {
    const sanitized = sanitizeExpression(expression)
    const validation = validateExpression(sanitized)
    return validation.isValid
  } catch {
    return false
  }
}

/**
 * Calculates factorial of a number (for future use)
 */
export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) {
    throw new Error('Factorial is only defined for non-negative integers')
  }
  
  if (n === 0 || n === 1) return 1
  
  let result = 1
  for (let i = 2; i <= n; i++) {
    result *= i
  }
  
  return result
}

/**
 * Memory operations helper functions
 */
export const memoryOperations = {
  add: (currentMemory: number, value: number): number => currentMemory + value,
  subtract: (currentMemory: number, value: number): number => currentMemory - value,
  store: (value: number): number => value,
  clear: (): number => 0,
  recall: (memory: number): number => memory
}