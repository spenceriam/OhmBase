/**
 * Component Knowledge Library - Query Utilities and Validation
 * Provides search, validation, and suggestion capabilities for electronic components
 */

import {
  ComponentSpec,
  ComponentLibrary,
  ComponentQuery,
  ComponentSearchResult,
  ValidationResult,
  CircuitValidation,
  SuggestionContext,
  ComponentCategory,
  ComponentSubtype,
  PinRequirement
} from './schema';

// Import all component specifications
import { LED_STANDARD, LED_RGB } from './data/led';
import { RESISTOR_FIXED, RESISTOR_CURRENT_LIMITING, RESISTOR_PULLUP } from './data/resistor';
import { BUTTON_TACTILE, SWITCH_TOGGLE } from './data/button';
import { POTENTIOMETER_LINEAR, POTENTIOMETER_LOGARITHMIC } from './data/potentiometer';
import { BATTERY_9V_ALKALINE, BATTERY_9V_LITHIUM, BATTERY_AA_ALKALINE } from './data/battery';

/**
 * Complete component library with all specifications
 */
export const COMPONENT_LIBRARY: ComponentLibrary = {
  version: '1.0.0',
  lastUpdated: new Date().toISOString(),
  components: {
    [LED_STANDARD.id]: LED_STANDARD,
    [LED_RGB.id]: LED_RGB,
    [RESISTOR_FIXED.id]: RESISTOR_FIXED,
    [RESISTOR_CURRENT_LIMITING.id]: RESISTOR_CURRENT_LIMITING,
    [RESISTOR_PULLUP.id]: RESISTOR_PULLUP,
    [BUTTON_TACTILE.id]: BUTTON_TACTILE,
    [SWITCH_TOGGLE.id]: SWITCH_TOGGLE,
    [POTENTIOMETER_LINEAR.id]: POTENTIOMETER_LINEAR,
    [POTENTIOMETER_LOGARITHMIC.id]: POTENTIOMETER_LOGARITHMIC,
    [BATTERY_9V_ALKALINE.id]: BATTERY_9V_ALKALINE,
    [BATTERY_9V_LITHIUM.id]: BATTERY_9V_LITHIUM,
    [BATTERY_AA_ALKALINE.id]: BATTERY_AA_ALKALINE
  },
  categories: {
    passive: ['resistor_fixed', 'resistor_current_limiting', 'resistor_pullup'],
    active: ['led_standard', 'led_rgb'],
    electromechanical: ['button_tactile', 'switch_toggle', 'potentiometer_linear', 'potentiometer_logarithmic'],
    power: ['battery_9v_alkaline', 'battery_9v_lithium', 'battery_aa_alkaline']
  }
};

/**
 * Get component specification by ID
 */
export function getComponent(id: string): ComponentSpec | null {
  return COMPONENT_LIBRARY.components[id] || null;
}

/**
 * Get all components in a category
 */
export function getComponentsByCategory(category: ComponentCategory): ComponentSpec[] {
  const componentIds = COMPONENT_LIBRARY.categories[category] || [];
  return componentIds.map(id => COMPONENT_LIBRARY.components[id]).filter(Boolean);
}

/**
 * Get all components of a specific subtype
 */
export function getComponentsBySubtype(subtype: ComponentSubtype): ComponentSpec[] {
  return Object.values(COMPONENT_LIBRARY.components).filter(
    component => component.subtype === subtype
  );
}

/**
 * Search components based on query parameters
 */
export function searchComponents(query: ComponentQuery): ComponentSearchResult[] {
  const results: ComponentSearchResult[] = [];
  
  for (const component of Object.values(COMPONENT_LIBRARY.components)) {
    let relevanceScore = 0;
    const matchedFields: string[] = [];
    
    // Category match
    if (query.category && component.category === query.category) {
      relevanceScore += 10;
      matchedFields.push('category');
    }
    
    // Subtype match
    if (query.subtype && component.subtype === query.subtype) {
      relevanceScore += 15;
      matchedFields.push('subtype');
    }
    
    // Name/alias match
    if (query.name) {
      const searchTerm = query.name.toLowerCase();
      if (component.name.toLowerCase().includes(searchTerm)) {
        relevanceScore += 20;
        matchedFields.push('name');
      }
      
      for (const alias of component.aliases) {
        if (alias.toLowerCase().includes(searchTerm)) {
          relevanceScore += 15;
          matchedFields.push('alias');
          break;
        }
      }
    }
    
    // Pin requirements match
    if (query.pinRequirements && query.pinRequirements.length > 0) {
      const componentPinReqs = component.pinGuidance.required;
      const matchingPins = query.pinRequirements.filter(req => 
        componentPinReqs.includes(req)
      );
      
      if (matchingPins.length > 0) {
        relevanceScore += matchingPins.length * 5;
        matchedFields.push('pinRequirements');
      }
    }
    
    // Applications match
    if (query.applications && query.applications.length > 0) {
      for (const app of query.applications) {
        const appLower = app.toLowerCase();
        if (component.applications.some(compApp => 
          compApp.toLowerCase().includes(appLower)
        )) {
          relevanceScore += 8;
          matchedFields.push('applications');
          break;
        }
      }
    }
    
    // Safety level match
    if (query.safetyLevel && component.safety.level === query.safetyLevel) {
      relevanceScore += 5;
      matchedFields.push('safetyLevel');
    }
    
    // Only include components with some relevance
    if (relevanceScore > 0) {
      results.push({
        component,
        relevanceScore,
        matchedFields
      });
    }
  }
  
  // Sort by relevance score (highest first)
  return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Find components that work well together
 */
export function getRelatedComponents(componentId: string): ComponentSpec[] {
  const component = getComponent(componentId);
  if (!component || !component.relatedComponents) {
    return [];
  }
  
  return component.relatedComponents
    .map(id => getComponent(id))
    .filter(Boolean) as ComponentSpec[];
}

/**
 * Validate a component selection for basic compatibility
 */
export function validateComponent(
  componentId: string,
  context?: { boardType?: string; voltage?: number; current?: number }
): ValidationResult {
  const component = getComponent(componentId);
  if (!component) {
    return {
      valid: false,
      errors: [`Component ${componentId} not found`],
      warnings: []
    };
  }
  
  const errors: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];
  
  // Voltage validation
  if (context?.voltage) {
    const maxVoltage = component.safety.maxRatings.voltage?.max;
    if (maxVoltage && context.voltage > maxVoltage) {
      errors.push(`Supply voltage ${context.voltage}V exceeds maximum rating ${maxVoltage}V`);
    }
  }
  
  // Current validation
  if (context?.current) {
    const maxCurrent = component.safety.maxRatings.current?.max;
    if (maxCurrent && context.current > maxCurrent) {
      errors.push(`Current ${context.current}mA exceeds maximum rating ${maxCurrent}mA`);
    }
  }
  
  // Component-specific validations
  if (component.subtype === 'led' && component.pinGuidance.requiresCurrentLimiting) {
    suggestions.push('LED requires current limiting resistor - consider adding resistor_current_limiting');
  }
  
  if (component.subtype === 'button' && component.pinGuidance.requiresPullResistor) {
    suggestions.push('Button requires pull-up resistor - consider adding resistor_pullup or using internal pull-up');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    suggestions
  };
}

/**
 * Validate a complete circuit configuration
 */
export function validateCircuit(componentIds: string[]): CircuitValidation[] {
  const validations: CircuitValidation[] = [];
  
  for (const componentId of componentIds) {
    const component = getComponent(componentId);
    if (!component) continue;
    
    const validation: CircuitValidation = {
      componentId,
      issues: {
        missingSafetyComponents: [],
        incorrectPinAssignment: [],
        powerRatingExceeded: [],
        incompatibleComponents: []
      },
      recommendations: []
    };
    
    // Check for missing safety components
    if (component.subtype === 'led') {
      const hasCurrentLimitingResistor = componentIds.some(id => {
        const comp = getComponent(id);
        return comp?.id === 'resistor_current_limiting' || 
               comp?.subtype === 'resistor';
      });
      
      if (!hasCurrentLimitingResistor) {
        validation.issues.missingSafetyComponents.push('Current limiting resistor required for LED');
        validation.recommendations.push('Add current limiting resistor (220Ω typical for 5V)');
      }
    }
    
    if (component.subtype === 'button') {
      const hasPullUpResistor = componentIds.some(id => {
        const comp = getComponent(id);
        return comp?.id === 'resistor_pullup' || comp?.subtype === 'resistor';
      });
      
      if (!hasPullUpResistor) {
        validation.issues.missingSafetyComponents.push('Pull-up resistor recommended for button');
        validation.recommendations.push('Add pull-up resistor (10kΩ) or use Arduino internal pull-up');
      }
    }
    
    validations.push(validation);
  }
  
  return validations;
}

/**
 * Get component suggestions based on project context
 */
export function suggestComponents(context: SuggestionContext): ComponentSearchResult[] {
  const suggestions: ComponentSearchResult[] = [];
  
  // Basic Arduino project suggestions
  if (context.projectType === 'basic' || !context.projectType) {
    suggestions.push(
      { component: LED_STANDARD, relevanceScore: 20, matchedFields: ['basic_project'] },
      { component: RESISTOR_CURRENT_LIMITING, relevanceScore: 18, matchedFields: ['basic_project'] },
      { component: BUTTON_TACTILE, relevanceScore: 15, matchedFields: ['basic_project'] },
      { component: RESISTOR_PULLUP, relevanceScore: 12, matchedFields: ['basic_project'] }
    );
  }
  
  // Power supply suggestions based on requirements
  if (context.requirements?.includes('portable') || context.requirements?.includes('battery')) {
    suggestions.push(
      { component: BATTERY_9V_ALKALINE, relevanceScore: 15, matchedFields: ['portable'] },
      { component: BATTERY_AA_ALKALINE, relevanceScore: 12, matchedFields: ['portable'] }
    );
  }
  
  // High-performance suggestions
  if (context.constraints?.complexity === 'advanced') {
    suggestions.push(
      { component: LED_RGB, relevanceScore: 18, matchedFields: ['advanced'] },
      { component: POTENTIOMETER_LINEAR, relevanceScore: 15, matchedFields: ['advanced'] },
      { component: BATTERY_9V_LITHIUM, relevanceScore: 12, matchedFields: ['advanced'] }
    );
  }
  
  return suggestions.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Calculate resistor value for LED current limiting
 */
export function calculateLEDResistor(
  supplyVoltage: number,
  ledForwardVoltage: number,
  desiredCurrent: number
): { resistance: number; power: number; recommendedValue: string } {
  const resistance = (supplyVoltage - ledForwardVoltage) / (desiredCurrent / 1000);
  const power = Math.pow(desiredCurrent / 1000, 2) * resistance;
  
  // Find nearest standard resistor value (E12 series)
  const e12Values = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  let decade = 1;
  let normalizedValue = resistance;
  
  while (normalizedValue >= 10) {
    normalizedValue /= 10;
    decade *= 10;
  }
  
  const nearestE12 = e12Values.reduce((prev, curr) => 
    Math.abs(curr - normalizedValue) < Math.abs(prev - normalizedValue) ? curr : prev
  );
  
  const recommendedResistance = nearestE12 * decade;
  let recommendedValue = '';
  
  if (recommendedResistance >= 1000) {
    recommendedValue = `${recommendedResistance / 1000}kΩ`;
  } else {
    recommendedValue = `${recommendedResistance}Ω`;
  }
  
  return {
    resistance: recommendedResistance,
    power,
    recommendedValue
  };
}

/**
 * Get component count by category
 */
export function getComponentStats(): { [category: string]: number } {
  const stats: { [category: string]: number } = {};
  
  for (const component of Object.values(COMPONENT_LIBRARY.components)) {
    stats[component.category] = (stats[component.category] || 0) + 1;
  }
  
  return stats;
}

// Export all component specifications for direct access
export * from './data/led';
export * from './data/resistor';
export * from './data/button';
export * from './data/potentiometer';
export * from './data/battery';
export * from './schema';
