/**
 * Intelligent Pin Assignment Algorithm
 * Automatically assigns Arduino pins to components based on board capabilities and component requirements
 * 
 * Dependencies:
 * - Board capabilities from src/lib/boards/ (issue #6)
 * - Component knowledge from src/lib/knowledge/ (issue #7)
 */

import {
  getBoardCapabilities,
  getBoardConstraints,
  queryPins,
  getAvailablePinsForComponent,
  validatePinAssignment,
  PinDefinition
} from './boards';

import {
  getComponent,
  validateComponent,
  getComponentCompatibility,
  ComponentSpec
} from './knowledge';

import { Schematic, Component, Connection } from './types';

export interface PinAssignmentRequest {
  boardId: string;
  components: Component[];
  existingConnections?: Connection[];
  preferences?: {
    preferredPins?: { [componentId: string]: string };
    avoidPins?: string[];
    prioritizeComponents?: string[];
  };
}

export interface PinAssignmentResult {
  success: boolean;
  assignments: { [componentId: string]: string };
  connections: Connection[];
  addedSafetyComponents: Component[];
  errors: string[];
  warnings: string[];
  recommendations: string[];
}

export interface ComponentPinRequirement {
  componentId: string;
  component: Component;
  spec: ComponentSpec;
  requiredPinTypes: string[];
  preferredPins: string[];
  priority: number;
}

/**
 * Main pin assignment function - assigns pins to all components in a schematic
 */
export function assignPins(request: PinAssignmentRequest): PinAssignmentResult {
  const {
    boardId,
    components,
    existingConnections = [],
    preferences = {}
  } = request;

  // Get board data
  const board = getBoardCapabilities(boardId);
  const constraints = getBoardConstraints(boardId);
  
  if (!board || !constraints) {
    return {
      success: false,
      assignments: {},
      connections: [],
      addedSafetyComponents: [],
      errors: [`Board ${boardId} not found or not supported`],
      warnings: [],
      recommendations: []
    };
  }

  const result: PinAssignmentResult = {
    success: false,
    assignments: {},
    connections: [...existingConnections],
    addedSafetyComponents: [],
    errors: [],
    warnings: [],
    recommendations: []
  };

  try {
    // Step 1: Analyze components and add safety components
    const { components: enhancedComponents, addedComponents } = addRequiredSafetyComponents(components);
    result.addedSafetyComponents = addedComponents;

    // Step 2: Build component requirements
    const requirements = buildComponentRequirements(enhancedComponents);
    if (requirements.length === 0) {
      result.success = true;
      return result;
    }

    // Step 3: Sort components by priority (complex components first)
    const sortedRequirements = prioritizeComponents(requirements, preferences.prioritizeComponents);

    // Step 4: Track used pins
    const usedPins = new Set<string>();
    
    // Reserve pins from existing connections
    existingConnections.forEach(conn => {
      if (conn.toPin) usedPins.add(conn.toPin);
      if (conn.fromPin) usedPins.add(conn.fromPin);
    });

    // Add user-preferred avoided pins
    preferences.avoidPins?.forEach(pin => usedPins.add(pin));

    // Step 5: Assign pins for each component
    for (const requirement of sortedRequirements) {
      const assignment = assignComponentPin(
        requirement,
        board,
        constraints,
        usedPins,
        preferences.preferredPins?.[requirement.componentId]
      );

      if (assignment.success && assignment.pin) {
        result.assignments[requirement.componentId] = assignment.pin.id;
        usedPins.add(assignment.pin.id);
        
        // Create connection
        result.connections.push({
          id: `conn_${requirement.componentId}`,
          fromComponent: requirement.componentId,
          fromPin: 'default', // Component's main pin
          toPin: assignment.pin.id,
          wireColor: getDefaultWireColor(requirement.component, requirement.spec)
        });

        result.warnings.push(...assignment.warnings);
        result.recommendations.push(...assignment.recommendations);
      } else {
        result.errors.push(...assignment.errors);
      }
    }

    // Step 6: Validate complete assignment
    const validation = validatePinAssignment(boardId, result.assignments);
    result.success = validation.success && result.errors.length === 0;
    result.errors.push(...validation.errors);
    result.warnings.push(...validation.warnings);

    // Step 7: Add power and ground connections
    addPowerConnections(result, enhancedComponents, board);

    return result;

  } catch (error) {
    result.errors.push(`Pin assignment failed: ${error}`);
    return result;
  }
}

/**
 * Add required safety components (current limiting resistors, pull-ups, etc.)
 */
function addRequiredSafetyComponents(components: Component[]): {
  components: Component[];
  addedComponents: Component[];
} {
  const enhancedComponents = [...components];
  const addedComponents: Component[] = [];

  for (const component of components) {
    const spec = getComponent(component.type);
    if (!spec) continue;

    // Add current limiting resistor for LEDs
    if (spec.subtype === 'led' && spec.pinGuidance.requiresCurrentLimiting) {
      const hasResistor = components.some(c => {
        const cSpec = getComponent(c.type);
        return cSpec?.subtype === 'resistor';
      });

      if (!hasResistor) {
        const resistor: Component = {
          id: `resistor_${component.id}`,
          type: 'resistor_current_limiting',
          position: [component.position[0] + 50, component.position[1]],
          rotation: 0,
          properties: {
            value: '220',
            unit: 'Ω'
          }
        };
        enhancedComponents.push(resistor);
        addedComponents.push(resistor);
      }
    }

    // Add pull-up resistor for buttons
    if (spec.subtype === 'button' && spec.pinGuidance.requiresPullResistor) {
      const hasPullUp = components.some(c => {
        const cSpec = getComponent(c.type);
        return cSpec?.id === 'resistor_pullup';
      });

      if (!hasPullUp) {
        const pullUp: Component = {
          id: `pullup_${component.id}`,
          type: 'resistor_pullup',
          position: [component.position[0] + 50, component.position[1] - 30],
          rotation: 0,
          properties: {
            value: '10',
            unit: 'kΩ'
          }
        };
        enhancedComponents.push(pullUp);
        addedComponents.push(pullUp);
      }
    }
  }

  return { components: enhancedComponents, addedComponents };
}

/**
 * Build component requirements for pin assignment
 */
function buildComponentRequirements(components: Component[]): ComponentPinRequirement[] {
  const requirements: ComponentPinRequirement[] = [];

  for (const component of components) {
    const spec = getComponent(component.type);
    if (!spec) continue;

    // Skip power components (they don't need digital/analog pins)
    if (spec.category === 'power') continue;

    const requirement: ComponentPinRequirement = {
      componentId: component.id,
      component,
      spec,
      requiredPinTypes: spec.pinGuidance.required,
      preferredPins: [], // Will be filled based on component type
      priority: getComponentPriority(spec)
    };

    requirements.push(requirement);
  }

  return requirements;
}

/**
 * Assign priority to components (higher number = higher priority)
 */
function getComponentPriority(spec: ComponentSpec): number {
  // PWM components get highest priority (limited PWM pins)
  if (spec.pinGuidance.preferred?.includes('pwm')) return 10;
  
  // Analog components get high priority (limited analog pins)
  if (spec.pinGuidance.required.includes('analog')) return 8;
  
  // Communication components get medium-high priority
  if (spec.pinGuidance.required.includes('communication')) return 6;
  
  // Digital components get standard priority
  if (spec.pinGuidance.required.includes('digital')) return 4;
  
  // Everything else gets low priority
  return 2;
}

/**
 * Prioritize components based on requirements and user preferences
 */
function prioritizeComponents(
  requirements: ComponentPinRequirement[],
  prioritizeComponents?: string[]
): ComponentPinRequirement[] {
  return requirements.sort((a, b) => {
    // User-specified priority first
    if (prioritizeComponents) {
      const aUserPriority = prioritizeComponents.indexOf(a.componentId);
      const bUserPriority = prioritizeComponents.indexOf(b.componentId);
      
      if (aUserPriority !== -1 && bUserPriority !== -1) {
        return aUserPriority - bUserPriority;
      }
      if (aUserPriority !== -1) return -1;
      if (bUserPriority !== -1) return 1;
    }

    // Then by component priority
    if (a.priority !== b.priority) {
      return b.priority - a.priority;
    }

    // Finally by component ID for consistency
    return a.componentId.localeCompare(b.componentId);
  });
}

/**
 * Assign a pin to a specific component
 */
function assignComponentPin(
  requirement: ComponentPinRequirement,
  board: any,
  constraints: any,
  usedPins: Set<string>,
  preferredPin?: string
): {
  success: boolean;
  pin?: PinDefinition;
  errors: string[];
  warnings: string[];
  recommendations: string[];
} {
  const { componentId, component, spec } = requirement;
  const result = {
    success: false,
    pin: undefined as PinDefinition | undefined,
    errors: [] as string[],
    warnings: [] as string[],
    recommendations: [] as string[]
  };

  // Try preferred pin first
  if (preferredPin) {
    const pin = board.pins.find((p: PinDefinition) => p.id === preferredPin);
    if (pin && !usedPins.has(pin.id) && isPinCompatible(pin, spec)) {
      result.success = true;
      result.pin = pin;
      return result;
    } else if (pin && usedPins.has(pin.id)) {
      result.warnings.push(`Preferred pin ${preferredPin} for ${componentId} is already in use`);
    }
  }

  // Get available pins for this component type
  const availablePins = getAvailablePinsForComponent(
    board.id,
    spec.subtype,
    Array.from(usedPins)
  );

  if (availablePins.length === 0) {
    result.errors.push(`No available pins for component ${componentId} (${spec.name})`);
    return result;
  }

  // Select best pin based on component requirements
  const bestPin = selectBestPin(availablePins, spec, constraints);
  
  if (bestPin) {
    result.success = true;
    result.pin = bestPin;
    
    // Add recommendations based on pin selection
    if (bestPin.notes) {
      result.recommendations.push(`${componentId} on ${bestPin.id}: ${bestPin.notes}`);
    }
  } else {
    result.errors.push(`Failed to find suitable pin for component ${componentId}`);
  }

  return result;
}

/**
 * Check if a pin is compatible with a component specification
 */
function isPinCompatible(pin: PinDefinition, spec: ComponentSpec): boolean {
  // Check required pin types
  for (const requiredType of spec.pinGuidance.required) {
    switch (requiredType) {
      case 'digital':
        if (!['digital', 'pwm'].includes(pin.type)) return false;
        break;
      case 'analog':
        if (pin.type !== 'analog') return false;
        break;
      case 'pwm':
        if (!pin.capabilities?.pwm) return false;
        break;
      case 'communication':
        if (!['serial', 'spi', 'i2c'].some(cat => pin.categories.includes(cat as any))) return false;
        break;
    }
  }

  return true;
}

/**
 * Select the best pin for a component from available options
 */
function selectBestPin(
  availablePins: PinDefinition[],
  spec: ComponentSpec,
  constraints: any
): PinDefinition | null {
  if (availablePins.length === 0) return null;

  // Score pins based on suitability
  const scoredPins = availablePins.map(pin => {
    let score = 0;

    // Prefer pins that match preferred requirements
    if (spec.pinGuidance.preferred) {
      for (const preferred of spec.pinGuidance.preferred) {
        switch (preferred) {
          case 'pwm':
            if (pin.capabilities?.pwm) score += 10;
            break;
          case 'analog':
            if (pin.type === 'analog') score += 8;
            break;
          case 'digital':
            if (pin.type === 'digital') score += 6;
            break;
        }
      }
    }

    // Prefer pins recommended for this component type
    const componentType = spec.subtype;
    const preferredPins = constraints.preferences[componentType] || [];
    if (preferredPins.includes(pin.id)) {
      score += 15;
    }

    // Slight preference for lower-numbered pins (easier to remember)
    if (pin.number !== undefined) {
      score += (20 - Math.min(pin.number, 20)) * 0.1;
    }

    return { pin, score };
  });

  // Return the highest-scored pin
  scoredPins.sort((a, b) => b.score - a.score);
  return scoredPins[0].pin;
}

/**
 * Add power and ground connections for all components
 */
function addPowerConnections(
  result: PinAssignmentResult,
  components: Component[],
  board: any
): void {
  const powerPin = board.pins.find((p: PinDefinition) => p.id === '5V');
  const vinPin = board.pins.find((p: PinDefinition) => p.id === 'VIN');
  const groundPin = board.pins.find((p: PinDefinition) => p.id === 'GND' || p.id === 'GND1');

  for (const component of components) {
    const spec = getComponent(component.type);
    if (!spec) continue;

    // Determine component-specific pin names and target board pins
    const componentPowerPin = getComponentPowerPin(component.type);
    const componentGroundPin = getComponentGroundPin(component.type);
    const targetPowerPin = getTargetPowerPin(component.type, powerPin, vinPin);

    // Add power connection if component needs power
    if (spec.pinGuidance.required.includes('power') && componentPowerPin && targetPowerPin) {
      result.connections.push({
        id: `power_${component.id}`,
        fromComponent: component.id,
        fromPin: componentPowerPin,
        toPin: targetPowerPin.id,
        wireColor: 'red'
      });
    }

    // Add ground connection if component needs ground  
    if (spec.pinGuidance.required.includes('ground') && componentGroundPin && groundPin) {
      result.connections.push({
        id: `ground_${component.id}`,
        fromComponent: component.id,
        fromPin: componentGroundPin,
        toPin: groundPin.id,
        wireColor: 'black'
      });
    }
  }
}

/**
 * Get the power pin name for different component types
 */
function getComponentPowerPin(componentType: string): string | null {
  switch (componentType) {
    case 'battery_9v':
      return 'positive';
    case 'led':
    case 'button':
    case 'potentiometer':
      return 'vcc'; // Most components use vcc for power input
    default:
      return 'vcc'; // Default assumption
  }
}

/**
 * Get the ground pin name for different component types
 */
function getComponentGroundPin(componentType: string): string | null {
  switch (componentType) {
    case 'battery_9v':
      return 'negative';
    case 'led':
      return 'cathode'; // LED ground is through cathode
    case 'button':
    case 'potentiometer':
    default:
      return 'gnd'; // Most components use gnd for ground connection
  }
}

/**
 * Get the appropriate board power pin for different component types
 */
function getTargetPowerPin(componentType: string, powerPin: any, vinPin: any): any | null {
  switch (componentType) {
    case 'battery_9v':
      return vinPin; // Battery connects to VIN pin
    default:
      return powerPin; // Most components connect to 5V pin
  }
}

/**
 * Get default wire color for a component connection
 */
function getDefaultWireColor(component: Component, spec: ComponentSpec): string {
  switch (spec.subtype) {
    case 'led':
      return 'yellow';
    case 'button':
      return 'blue';
    case 'potentiometer':
      return 'green';
    case 'resistor':
      return 'orange';
    default:
      return 'gray';
  }
}

/**
 * Utility function to get pin assignment summary
 */
export function getPinAssignmentSummary(result: PinAssignmentResult): {
  totalComponents: number;
  assignedComponents: number;
  addedSafetyComponents: number;
  usedPins: string[];
  errors: number;
  warnings: number;
} {
  return {
    totalComponents: Object.keys(result.assignments).length + result.addedSafetyComponents.length,
    assignedComponents: Object.keys(result.assignments).length,
    addedSafetyComponents: result.addedSafetyComponents.length,
    usedPins: Object.values(result.assignments),
    errors: result.errors.length,
    warnings: result.warnings.length
  };
}
