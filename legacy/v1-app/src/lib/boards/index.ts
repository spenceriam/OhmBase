/**
 * Arduino Board Registry and Utilities
 * Centralizes all board definitions and provides query utilities
 */

import { 
  ARDUINO_UNO_CAPABILITIES, 
  ARDUINO_UNO_CONSTRAINTS,
  ARDUINO_UNO_PINS 
} from './arduino-uno';

import { 
  ARDUINO_NANO_EVERY_CAPABILITIES, 
  ARDUINO_NANO_EVERY_CONSTRAINTS,
  ARDUINO_NANO_EVERY_PINS 
} from './arduino-nano-every';

import { 
  ARDUINO_MEGA_CAPABILITIES, 
  ARDUINO_MEGA_CONSTRAINTS,
  ARDUINO_MEGA_PINS 
} from './arduino-mega';

import { 
  BoardCapabilities, 
  BoardRegistry, 
  PinDefinition, 
  PinQuery,
  PinAssignmentConstraints,
  PinAssignmentResult 
} from './types';

/**
 * Registry of all supported Arduino boards
 */
export const BOARD_REGISTRY: BoardRegistry = {
  [ARDUINO_UNO_CAPABILITIES.id]: ARDUINO_UNO_CAPABILITIES,
  [ARDUINO_NANO_EVERY_CAPABILITIES.id]: ARDUINO_NANO_EVERY_CAPABILITIES,
  [ARDUINO_MEGA_CAPABILITIES.id]: ARDUINO_MEGA_CAPABILITIES,
};

/**
 * Board constraints for pin assignment
 */
export const BOARD_CONSTRAINTS: { [boardId: string]: PinAssignmentConstraints } = {
  [ARDUINO_UNO_CAPABILITIES.id]: ARDUINO_UNO_CONSTRAINTS,
  [ARDUINO_NANO_EVERY_CAPABILITIES.id]: ARDUINO_NANO_EVERY_CONSTRAINTS,
  [ARDUINO_MEGA_CAPABILITIES.id]: ARDUINO_MEGA_CONSTRAINTS,
};

/**
 * Get board capabilities by ID
 */
export function getBoardCapabilities(boardId: string): BoardCapabilities | null {
  return BOARD_REGISTRY[boardId] || null;
}

/**
 * Get board constraints by ID
 */
export function getBoardConstraints(boardId: string): PinAssignmentConstraints | null {
  return BOARD_CONSTRAINTS[boardId] || null;
}

/**
 * Get all available board IDs
 */
export function getAvailableBoards(): string[] {
  return Object.keys(BOARD_REGISTRY);
}

/**
 * Query pins on a specific board
 */
export function queryPins(boardId: string, query: PinQuery = {}): PinDefinition[] {
  const board = getBoardCapabilities(boardId);
  if (!board) return [];

  return board.pins.filter(pin => {
    // Filter by type
    if (query.type && pin.type !== query.type) return false;
    
    // Filter by category
    if (query.category && !pin.categories.includes(query.category)) return false;
    
    // Filter by availability
    if (query.available !== undefined && pin.available !== query.available) return false;
    
    // Filter by capabilities
    if (query.capabilities) {
      for (const [capability, required] of Object.entries(query.capabilities)) {
        if (required && !pin.capabilities?.[capability as keyof typeof pin.capabilities]) {
          return false;
        }
      }
    }
    
    // Exclude specific pins
    if (query.excludePins && query.excludePins.includes(pin.id)) return false;
    
    return true;
  });
}

/**
 * Get available pins for a specific component type
 */
export function getAvailablePinsForComponent(
  boardId: string, 
  componentType: string,
  usedPins: string[] = []
): PinDefinition[] {
  const constraints = getBoardConstraints(boardId);
  if (!constraints) return [];

  // Get preferred pins for this component type
  const preferredPins = constraints.preferences[componentType as keyof typeof constraints.preferences] || [];
  
  // Build query based on component requirements
  const query: PinQuery = {
    available: true,
    excludePins: [...constraints.reserved, ...usedPins]
  };

  // Add specific requirements based on component type
  if (constraints.rules.requiresPWM.includes(componentType)) {
    query.capabilities = { pwm: true };
  } else if (constraints.rules.requiresAnalog.includes(componentType)) {
    query.type = 'analog';
  }

  const availablePins = queryPins(boardId, query);
  
  // Sort by preference (preferred pins first)
  return availablePins.sort((a, b) => {
    const aPreferred = preferredPins.includes(a.id);
    const bPreferred = preferredPins.includes(b.id);
    
    if (aPreferred && !bPreferred) return -1;
    if (!aPreferred && bPreferred) return 1;
    
    // If both or neither are preferred, sort by pin number
    const aNum = a.number || 999;
    const bNum = b.number || 999;
    return aNum - bNum;
  });
}

/**
 * Validate pin assignment for a board
 */
export function validatePinAssignment(
  boardId: string,
  assignments: { [componentId: string]: string }
): PinAssignmentResult {
  const board = getBoardCapabilities(boardId);
  const constraints = getBoardConstraints(boardId);
  
  if (!board || !constraints) {
    return {
      success: false,
      assignedPins: {},
      errors: [`Board ${boardId} not found`],
      warnings: []
    };
  }

  const errors: string[] = [];
  const warnings: string[] = [];
  const usedPins = new Set<string>();

  // Check each assignment
  for (const [componentId, pinId] of Object.entries(assignments)) {
    const pin = board.pins.find(p => p.id === pinId);
    
    if (!pin) {
      errors.push(`Pin ${pinId} does not exist on board ${boardId}`);
      continue;
    }
    
    if (!pin.available) {
      errors.push(`Pin ${pinId} is not available for general use`);
      continue;
    }
    
    if (usedPins.has(pinId)) {
      errors.push(`Pin ${pinId} is assigned to multiple components`);
      continue;
    }
    
    if (constraints.reserved.includes(pinId)) {
      errors.push(`Pin ${pinId} is reserved and cannot be used`);
      continue;
    }
    
    if (constraints.avoid.includes(pinId)) {
      warnings.push(`Pin ${pinId} should be avoided for general use`);
    }
    
    usedPins.add(pinId);
  }

  return {
    success: errors.length === 0,
    assignedPins: assignments,
    errors,
    warnings
  };
}

/**
 * Get pin by ID from a specific board
 */
export function getPinById(boardId: string, pinId: string): PinDefinition | null {
  const board = getBoardCapabilities(boardId);
  if (!board) return null;
  
  return board.pins.find(pin => pin.id === pinId) || null;
}

/**
 * Check if a board supports a specific feature
 */
export function boardSupportsFeature(boardId: string, feature: string): boolean {
  const board = getBoardCapabilities(boardId);
  if (!board) return false;
  
  return Boolean(board.features?.[feature as keyof typeof board.features]);
}

/**
 * Get board summary information
 */
export function getBoardSummary(boardId: string) {
  const board = getBoardCapabilities(boardId);
  if (!board) return null;
  
  const digitalPins = board.pins.filter(p => p.type === 'digital' || p.type === 'pwm').length;
  const analogPins = board.pins.filter(p => p.type === 'analog').length;
  const pwmPins = board.pins.filter(p => p.capabilities?.pwm).length;
  
  return {
    name: board.name,
    microcontroller: board.microcontroller.name,
    digitalPins,
    analogPins,
    pwmPins,
    flashMemory: board.microcontroller.flashMemory,
    sram: board.microcontroller.sram,
    clockSpeed: board.microcontroller.clockSpeed
  };
}

// Re-export types and individual board definitions
export * from './types';
export * from './arduino-uno';
export * from './arduino-nano-every';
export * from './arduino-mega';
