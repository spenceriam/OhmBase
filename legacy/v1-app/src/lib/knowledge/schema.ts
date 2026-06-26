/**
 * Component Knowledge Library Schema
 * TypeScript-first approach for component specifications and validation
 */

// Base types for component properties
export type ComponentCategory = 
  | 'passive' 
  | 'active' 
  | 'electromechanical' 
  | 'power' 
  | 'sensor' 
  | 'display' 
  | 'communication';

export type ComponentSubtype = 
  | 'resistor' 
  | 'capacitor' 
  | 'inductor' 
  | 'diode' 
  | 'led' 
  | 'transistor' 
  | 'ic' 
  | 'button' 
  | 'switch' 
  | 'potentiometer' 
  | 'battery' 
  | 'motor' 
  | 'sensor' 
  | 'display';

export type PinRequirement = 
  | 'digital' 
  | 'analog' 
  | 'pwm' 
  | 'power' 
  | 'ground' 
  | 'communication';

export type SafetyLevel = 'low' | 'medium' | 'high' | 'critical';

// Value ranges and units
export interface ValueRange {
  min: number;
  max: number;
  unit: string;
  typical?: number;
  tolerance?: number; // Percentage tolerance
}

export interface ElectricalProperty {
  name: string;
  value?: number | ValueRange;
  unit: string;
  description?: string;
}

// Connection and pin guidance
export interface PinGuidance {
  /** Required pin types for this component */
  required: PinRequirement[];
  
  /** Preferred pin types (if available) */
  preferred?: PinRequirement[];
  
  /** Pins to avoid for this component */
  avoid?: PinRequirement[];
  
  /** Specific connection notes */
  notes?: string[];
  
  /** Whether component requires pull-up/pull-down resistors */
  requiresPullResistor?: 'up' | 'down' | 'either';
  
  /** Whether component requires current limiting resistor */
  requiresCurrentLimiting?: boolean;
}

// Safety and handling information
export interface SafetyInfo {
  level: SafetyLevel;
  warnings: string[];
  precautions: string[];
  maxRatings: {
    voltage?: ValueRange;
    current?: ValueRange;
    power?: ValueRange;
    temperature?: ValueRange;
  };
  esd_sensitive?: boolean;
}

// Component specifications
export interface ComponentSpec {
  /** Unique identifier for the component */
  id: string;
  
  /** Human-readable name */
  name: string;
  
  /** Alternative names and aliases */
  aliases: string[];
  
  /** Component category */
  category: ComponentCategory;
  
  /** Specific component subtype */
  subtype: ComponentSubtype;
  
  /** Brief description */
  description: string;
  
  /** Detailed electrical properties */
  properties: ElectricalProperty[];
  
  /** Standard values/models available */
  standardValues?: (number | string)[];
  
  /** Pin connection guidance */
  pinGuidance: PinGuidance;
  
  /** Safety information */
  safety: SafetyInfo;
  
  /** Common applications */
  applications: string[];
  
  /** Related components (for suggestions) */
  relatedComponents?: string[];
  
  /** Datasheet URLs or references */
  datasheets?: string[];
  
  /** Additional notes */
  notes?: string[];
  
  /** Visual symbol or schematic representation */
  symbol?: string;
  
  /** Package types available */
  packages?: string[];
  
  /** Typical use cases in Arduino projects */
  arduinoUseCases?: {
    description: string;
    circuit: string; // Brief circuit description
    code?: string; // Example Arduino code snippet
  }[];
}

// Component library structure
export interface ComponentLibrary {
  version: string;
  lastUpdated: string;
  components: { [id: string]: ComponentSpec };
  categories: { [category: string]: string[] }; // category -> component IDs
}

// Query interfaces
export interface ComponentQuery {
  category?: ComponentCategory;
  subtype?: ComponentSubtype;
  name?: string;
  pinRequirements?: PinRequirement[];
  safetyLevel?: SafetyLevel;
  applications?: string[];
  properties?: { [propertyName: string]: number | ValueRange };
}

export interface ComponentSearchResult {
  component: ComponentSpec;
  relevanceScore: number;
  matchedFields: string[];
}

// Validation result types
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  suggestions?: string[];
}

export interface CircuitValidation {
  componentId: string;
  issues: {
    missingSafetyComponents: string[];
    incorrectPinAssignment: string[];
    powerRatingExceeded: string[];
    incompatibleComponents: string[];
  };
  recommendations: string[];
}

// Component relationship types
export interface ComponentRelationship {
  type: 'requires' | 'recommends' | 'incompatible' | 'alternative';
  componentId: string;
  reason: string;
}

// Extended component spec with relationships
export interface ExtendedComponentSpec extends ComponentSpec {
  relationships: ComponentRelationship[];
  compatibilityMatrix?: { [boardId: string]: boolean };
  costEstimate?: {
    currency: string;
    typical: number;
    range: [number, number];
  };
}

// Component suggestion context
export interface SuggestionContext {
  projectType?: string;
  boardType?: string;
  existingComponents?: string[];
  requirements?: string[];
  constraints?: {
    budget?: number;
    size?: 'compact' | 'standard' | 'large';
    complexity?: 'beginner' | 'intermediate' | 'advanced';
  };
}
