/**
 * AI Integration for Component Knowledge Library
 * Provides component suggestions and validation for AI-generated schematics
 */

import {
  ComponentSpec,
  ComponentSearchResult,
  ValidationResult,
  CircuitValidation,
  SuggestionContext
} from './schema';

import {
  searchComponents,
  validateComponent,
  validateCircuit,
  suggestComponents,
  getComponent,
  calculateLEDResistor,
  COMPONENT_LIBRARY
} from './index';

/**
 * Enhanced component suggestion for AI flows
 */
export interface AIComponentSuggestion {
  component: ComponentSpec;
  confidence: number;
  reasoning: string;
  alternatives: ComponentSpec[];
  safetyComponents: ComponentSpec[];
  calculatedValues?: {
    resistorValue?: string;
    powerRating?: string;
    voltage?: number;
  };
}

/**
 * AI-specific component validation with detailed feedback
 */
export interface AIValidationResult extends ValidationResult {
  aiRecommendations: {
    addComponents: string[];
    replaceComponents: { [componentId: string]: string };
    adjustValues: { [componentId: string]: any };
  };
  educationalNotes: string[];
}

/**
 * Get AI-enhanced component suggestions for schematic generation
 */
export function getAIComponentSuggestions(
  prompt: string,
  context: SuggestionContext
): AIComponentSuggestion[] {
  const suggestions: AIComponentSuggestion[] = [];
  const promptLower = prompt.toLowerCase();
  
  // LED detection and suggestions
  if (promptLower.includes('led') || promptLower.includes('light')) {
    const ledType = promptLower.includes('rgb') || promptLower.includes('color') ? 
      getComponent('led_rgb') : getComponent('led_standard');
    
    if (ledType) {
      const currentLimitingResistor = getComponent('resistor_current_limiting');
      
      suggestions.push({
        component: ledType,
        confidence: 0.9,
        reasoning: 'LED detected in prompt - requires current limiting resistor',
        alternatives: ledType.id === 'led_standard' ? 
          [getComponent('led_rgb')!].filter(Boolean) : 
          [getComponent('led_standard')!].filter(Boolean),
        safetyComponents: currentLimitingResistor ? [currentLimitingResistor] : [],
        calculatedValues: {
          resistorValue: '220Ω',
          powerRating: '1/4W',
          voltage: 5
        }
      });
    }
  }
  
  // Button detection and suggestions
  if (promptLower.includes('button') || promptLower.includes('switch') || promptLower.includes('press')) {
    const button = getComponent('button_tactile');
    const pullupResistor = getComponent('resistor_pullup');
    
    if (button) {
      suggestions.push({
        component: button,
        confidence: 0.85,
        reasoning: 'Button input detected - requires pull-up resistor for reliable operation',
        alternatives: [getComponent('switch_toggle')!].filter(Boolean),
        safetyComponents: pullupResistor ? [pullupResistor] : [],
        calculatedValues: {
          resistorValue: '10kΩ',
          powerRating: '1/4W'
        }
      });
    }
  }
  
  // Potentiometer detection
  if (promptLower.includes('pot') || promptLower.includes('dial') || 
      promptLower.includes('knob') || promptLower.includes('variable') ||
      promptLower.includes('brightness') || promptLower.includes('volume')) {
    
    const potType = promptLower.includes('audio') || promptLower.includes('volume') ?
      getComponent('potentiometer_logarithmic') : getComponent('potentiometer_linear');
    
    if (potType) {
      suggestions.push({
        component: potType,
        confidence: 0.8,
        reasoning: 'Variable control detected - potentiometer provides analog input',
        alternatives: potType.id === 'potentiometer_linear' ?
          [getComponent('potentiometer_logarithmic')!].filter(Boolean) :
          [getComponent('potentiometer_linear')!].filter(Boolean),
        safetyComponents: [],
        calculatedValues: {
          resistorValue: '10kΩ'
        }
      });
    }
  }
  
  // Battery/power detection
  if (promptLower.includes('battery') || promptLower.includes('portable') || 
      promptLower.includes('power') || context.requirements?.includes('portable')) {
    
    const batteryType = promptLower.includes('high current') || promptLower.includes('motor') ?
      getComponent('battery_aa_alkaline') : getComponent('battery_9v_alkaline');
    
    if (batteryType) {
      suggestions.push({
        component: batteryType,
        confidence: 0.75,
        reasoning: 'Portable power requirement detected',
        alternatives: [
          getComponent('battery_9v_lithium'),
          getComponent('battery_aa_alkaline')
        ].filter(Boolean) as ComponentSpec[],
        safetyComponents: []
      });
    }
  }
  
  return suggestions.sort((a, b) => b.confidence - a.confidence);
}

/**
 * Validate AI-generated schematic with educational feedback
 */
export function validateAISchematic(
  componentIds: string[],
  connections?: { [componentId: string]: string }
): AIValidationResult {
  const baseValidation = validateCircuit(componentIds);
  const aiRecommendations = {
    addComponents: [] as string[],
    replaceComponents: {} as { [componentId: string]: string },
    adjustValues: {} as { [componentId: string]: any }
  };
  const educationalNotes: string[] = [];
  
  // Check for LEDs without current limiting resistors
  const hasLED = componentIds.some(id => {
    const comp = getComponent(id);
    return comp?.subtype === 'led';
  });
  
  const hasCurrentLimitingResistor = componentIds.some(id => {
    const comp = getComponent(id);
    return comp?.id === 'resistor_current_limiting' || 
           (comp?.subtype === 'resistor' && comp.id !== 'resistor_pullup');
  });
  
  if (hasLED && !hasCurrentLimitingResistor) {
    aiRecommendations.addComponents.push('resistor_current_limiting');
    educationalNotes.push(
      'LEDs require current limiting resistors to prevent damage. ' +
      'Calculate: R = (Vsupply - Vled) / Idesired. For 5V and red LED: R = (5V - 2V) / 0.02A = 150Ω'
    );
  }
  
  // Check for buttons without pull-up resistors
  const hasButton = componentIds.some(id => {
    const comp = getComponent(id);
    return comp?.subtype === 'button';
  });
  
  const hasPullUpResistor = componentIds.some(id => {
    const comp = getComponent(id);
    return comp?.id === 'resistor_pullup';
  });
  
  if (hasButton && !hasPullUpResistor) {
    aiRecommendations.addComponents.push('resistor_pullup');
    educationalNotes.push(
      'Digital inputs need pull-up or pull-down resistors to prevent floating states. ' +
      '10kΩ pull-up to 5V is standard, or use Arduino internal pull-up with INPUT_PULLUP'
    );
  }
  
  // Power supply recommendations
  const hasPowerSource = componentIds.some(id => {
    const comp = getComponent(id);
    return comp?.category === 'power';
  });
  
  if (!hasPowerSource && componentIds.length > 2) {
    aiRecommendations.addComponents.push('battery_9v_alkaline');
    educationalNotes.push(
      'Complex circuits need external power supply. 9V battery through VIN pin provides ' +
      'regulated 5V and 3.3V outputs. USB power limited to 500mA.'
    );
  }
  
  // Combine all validation errors and warnings
  const allErrors = baseValidation.flatMap(v => v.issues.missingSafetyComponents);
  const allWarnings: string[] = [];
  
  return {
    valid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings,
    suggestions: educationalNotes,
    aiRecommendations,
    educationalNotes
  };
}

/**
 * Generate component suggestions for AI prompt enhancement
 */
export function enhancePromptWithComponents(prompt: string): {
  enhancedPrompt: string;
  suggestedComponents: ComponentSpec[];
  technicalNotes: string[];
} {
  const suggestions = getAIComponentSuggestions(prompt, { projectType: 'basic' });
  const suggestedComponents = suggestions.map(s => s.component);
  const technicalNotes: string[] = [];
  
  let enhancedPrompt = prompt;
  
  // Add technical details for LEDs
  if (suggestedComponents.some(c => c.subtype === 'led')) {
    enhancedPrompt += ' Include appropriate current limiting resistor for LED (220Ω for 5V supply).';
    technicalNotes.push('LED forward voltage: Red ~2V, Blue/White ~3.3V');
    technicalNotes.push('Standard LED current: 20mA');
  }
  
  // Add technical details for buttons
  if (suggestedComponents.some(c => c.subtype === 'button')) {
    enhancedPrompt += ' Include pull-up resistor (10kΩ) for button input.';
    technicalNotes.push('Button requires pull-up resistor to prevent floating input');
    technicalNotes.push('Use INPUT_PULLUP mode or external 10kΩ resistor to 5V');
  }
  
  // Add power considerations
  if (suggestedComponents.some(c => c.category === 'power')) {
    enhancedPrompt += ' Consider power requirements and battery capacity for portable operation.';
    technicalNotes.push('9V battery: ~550mAh capacity, good for low-power projects');
    technicalNotes.push('AA batteries: Higher capacity, better for motor/high-current applications');
  }
  
  return {
    enhancedPrompt,
    suggestedComponents,
    technicalNotes
  };
}

/**
 * Get component compatibility matrix
 */
export function getComponentCompatibility(componentIds: string[]): {
  compatible: boolean;
  conflicts: string[];
  recommendations: string[];
} {
  const conflicts: string[] = [];
  const recommendations: string[] = [];
  
  const components = componentIds.map(id => getComponent(id)).filter(Boolean) as ComponentSpec[];
  
  // Check for voltage compatibility
  const voltageRequirements = components
    .map(c => c.safety.maxRatings.voltage)
    .filter(Boolean);
  
  if (voltageRequirements.length > 1) {
    const minVoltage = Math.min(...voltageRequirements.map(v => v!.max));
    if (minVoltage < 5) {
      conflicts.push(`Some components have voltage ratings below 5V (Arduino supply voltage)`);
    }
  }
  
  // Check for current compatibility
  const totalCurrent = components.reduce((sum, component) => {
    if (component.subtype === 'led') {
      return sum + 20; // Typical LED current
    }
    return sum;
  }, 0);
  
  if (totalCurrent > 200) {
    conflicts.push(`Total current draw (${totalCurrent}mA) exceeds Arduino pin current limit (200mA)`);
    recommendations.push('Consider using transistors or external power for high-current components');
  }
  
  return {
    compatible: conflicts.length === 0,
    conflicts,
    recommendations
  };
}

/**
 * Export utility functions for AI flows
 */
export const AIComponentUtils = {
  searchComponents,
  validateComponent,
  validateCircuit,
  suggestComponents,
  calculateLEDResistor,
  getAIComponentSuggestions,
  validateAISchematic,
  enhancePromptWithComponents,
  getComponentCompatibility
};
