/**
 * Board capability and pin definition types
 * Used for pin assignment algorithm and component validation
 */

export type PinType = 'digital' | 'analog' | 'power' | 'ground' | 'communication' | 'pwm';
export type PinCategory = 'gpio' | 'adc' | 'power' | 'gnd' | 'serial' | 'spi' | 'i2c' | 'pwm';

export interface PinDefinition {
  /** Pin identifier (e.g., 'D13', 'A0', '5V') */
  id: string;
  
  /** Pin number for Arduino IDE reference */
  number?: number;
  
  /** Human-readable pin label */
  label: string;
  
  /** Primary pin type */
  type: PinType;
  
  /** Pin categories (can have multiple) */
  categories: PinCategory[];
  
  /** Physical coordinates on the board SVG (x, y) */
  position: [number, number];
  
  /** Whether this pin is available for general use */
  available: boolean;
  
  /** Special capabilities or restrictions */
  capabilities?: {
    pwm?: boolean;
    interrupt?: boolean;
    analogRead?: boolean;
    analogWrite?: boolean;
    serialRx?: boolean;
    serialTx?: boolean;
    spiSS?: boolean;
    spiMOSI?: boolean;
    spiMISO?: boolean;
    spiSCK?: boolean;
    i2cSDA?: boolean;
    i2cSCL?: boolean;
  };
  
  /** Maximum current rating in mA */
  maxCurrent?: number;
  
  /** Voltage level (3.3V or 5V) */
  voltage?: number;
  
  /** Additional notes or warnings */
  notes?: string;
}

export interface BoardCapabilities {
  /** Board identifier */
  id: string;
  
  /** Human-readable board name */
  name: string;
  
  /** Board version/revision */
  version: string;
  
  /** Microcontroller information */
  microcontroller: {
    name: string;
    architecture: string;
    clockSpeed: number; // MHz
    flashMemory: number; // KB
    sram: number; // KB
    eeprom?: number; // KB
  };
  
  /** Operating specifications */
  operating: {
    voltage: number; // V
    inputVoltageMin: number; // V
    inputVoltageMax: number; // V
    inputVoltageRecommendedMin: number; // V
    inputVoltageRecommendedMax: number; // V
  };
  
  /** All pins on the board */
  pins: PinDefinition[];
  
  /** Board physical dimensions */
  dimensions: {
    width: number; // mm
    height: number; // mm
    thickness?: number; // mm
  };
  
  /** Special features */
  features?: {
    wifi?: boolean;
    bluetooth?: boolean;
    ledMatrix?: boolean;
    usbType?: 'usb-b' | 'usb-c' | 'micro-usb';
    qwiic?: boolean;
  };
  
  /** Current limitations */
  currentLimits: {
    perPin: number; // mA
    totalPins: number; // mA
    rail5V: number; // mA
    rail3V3: number; // mA
  };
}

export interface PinAssignmentConstraints {
  /** Pins reserved for specific functions */
  reserved: string[];
  
  /** Pins that should be avoided for general use */
  avoid: string[];
  
  /** Preferred pins for specific component types */
  preferences: {
    led: string[];
    button: string[];
    potentiometer: string[];
    sensor: string[];
    motor: string[];
  };
  
  /** Pin compatibility rules */
  rules: {
    /** Components that require PWM pins */
    requiresPWM: string[];
    
    /** Components that require analog pins */
    requiresAnalog: string[];
    
    /** Components that require interrupt pins */
    requiresInterrupt: string[];
    
    /** Components that should avoid serial pins */
    avoidSerial: string[];
  };
}

export interface BoardRegistry {
  [boardId: string]: BoardCapabilities;
}

/**
 * Helper type for pin queries
 */
export interface PinQuery {
  type?: PinType;
  category?: PinCategory;
  available?: boolean;
  capabilities?: Partial<PinDefinition['capabilities']>;
  excludePins?: string[];
}

/**
 * Result type for pin assignment operations
 */
export interface PinAssignmentResult {
  success: boolean;
  assignedPins: { [componentId: string]: string };
  errors: string[];
  warnings: string[];
}
