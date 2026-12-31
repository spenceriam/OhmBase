/**
 * Pin Assignment Algorithm Tests
 * Validates pin assignment logic with various component combinations
 */

import { assignPins, PinAssignmentRequest } from './pin-assignment';
import { Component } from './types';

/**
 * Test data for various component combinations
 */
const testComponents = {
  simpleLED: (): Component[] => [
    {
      id: 'LED1',
      type: 'led_standard',
      position: [200, 200],
      rotation: 0,
      properties: { color: 'red' }
    }
  ],

  ledWithButton: (): Component[] => [
    {
      id: 'LED1',
      type: 'led_standard',
      position: [200, 200],
      rotation: 0,
      properties: { color: 'red' }
    },
    {
      id: 'BTN1',
      type: 'button_tactile',
      position: [300, 200],
      rotation: 0,
      properties: {}
    }
  ],

  complexCircuit: (): Component[] => [
    {
      id: 'LED1',
      type: 'led_standard',
      position: [200, 200],
      rotation: 0,
      properties: { color: 'red' }
    },
    {
      id: 'LED2',
      type: 'led_standard',
      position: [250, 200],
      rotation: 0,
      properties: { color: 'blue' }
    },
    {
      id: 'BTN1',
      type: 'button_tactile',
      position: [300, 200],
      rotation: 0,
      properties: {}
    },
    {
      id: 'POT1',
      type: 'potentiometer_linear',
      position: [350, 200],
      rotation: 0,
      properties: { value: '10k' }
    }
  ],

  rgbLED: (): Component[] => [
    {
      id: 'RGB1',
      type: 'led_rgb',
      position: [200, 200],
      rotation: 0,
      properties: {}
    }
  ]
};

/**
 * Run pin assignment tests
 */
export function runPinAssignmentTests(): {
  passed: number;
  failed: number;
  results: Array<{
    test: string;
    passed: boolean;
    result?: any;
    error?: string;
  }>;
} {
  const results: Array<{
    test: string;
    passed: boolean;
    result?: any;
    error?: string;
  }> = [];

  let passed = 0;
  let failed = 0;

  // Test 1: Simple LED assignment
  try {
    const request: PinAssignmentRequest = {
      boardId: 'arduino_uno_r3',
      components: testComponents.simpleLED()
    };

    const result = assignPins(request);
    
    const testPassed = result.success && 
                      Object.keys(result.assignments).length > 0 &&
                      result.addedSafetyComponents.length > 0; // Should add current limiting resistor

    results.push({
      test: 'Simple LED Assignment',
      passed: testPassed,
      result: {
        assignments: result.assignments,
        safetyComponents: result.addedSafetyComponents.length,
        errors: result.errors
      }
    });

    if (testPassed) passed++;
    else failed++;

  } catch (error) {
    results.push({
      test: 'Simple LED Assignment',
      passed: false,
      error: String(error)
    });
    failed++;
  }

  // Test 2: LED with Button
  try {
    const request: PinAssignmentRequest = {
      boardId: 'arduino_uno_r3',
      components: testComponents.ledWithButton()
    };

    const result = assignPins(request);
    
    const testPassed = result.success && 
                      Object.keys(result.assignments).length >= 2 &&
                      result.addedSafetyComponents.length >= 2; // Current limiting + pull-up

    results.push({
      test: 'LED with Button',
      passed: testPassed,
      result: {
        assignments: result.assignments,
        safetyComponents: result.addedSafetyComponents.length,
        connections: result.connections.length
      }
    });

    if (testPassed) passed++;
    else failed++;

  } catch (error) {
    results.push({
      test: 'LED with Button',
      passed: false,
      error: String(error)
    });
    failed++;
  }

  // Test 3: Complex Circuit
  try {
    const request: PinAssignmentRequest = {
      boardId: 'arduino_uno_r3',
      components: testComponents.complexCircuit()
    };

    const result = assignPins(request);
    
    const testPassed = result.success && 
                      Object.keys(result.assignments).length >= 4 &&
                      result.connections.length > 0;

    results.push({
      test: 'Complex Circuit',
      passed: testPassed,
      result: {
        assignments: result.assignments,
        totalComponents: result.addedSafetyComponents.length + testComponents.complexCircuit().length,
        warnings: result.warnings.length
      }
    });

    if (testPassed) passed++;
    else failed++;

  } catch (error) {
    results.push({
      test: 'Complex Circuit',
      passed: false,
      error: String(error)
    });
    failed++;
  }

  // Test 4: Pin Conflict Detection
  try {
    const request: PinAssignmentRequest = {
      boardId: 'arduino_uno_r3',
      components: testComponents.simpleLED(),
      preferences: {
        preferredPins: { 'LED1': 'D0' } // Try to use reserved serial pin
      }
    };

    const result = assignPins(request);
    
    // Should either warn about using serial pin or assign different pin
    const testPassed = result.warnings.length > 0 || 
                      Boolean(result.assignments['LED1'] && result.assignments['LED1'] !== 'D0');

    results.push({
      test: 'Pin Conflict Detection',
      passed: testPassed,
      result: {
        assignment: result.assignments['LED1'],
        warnings: result.warnings
      }
    });

    if (testPassed) passed++;
    else failed++;

  } catch (error) {
    results.push({
      test: 'Pin Conflict Detection',
      passed: false,
      error: String(error)
    });
    failed++;
  }

  // Test 5: Arduino Nano Every Compatibility
  try {
    const request: PinAssignmentRequest = {
      boardId: 'arduino_nano_every',
      components: testComponents.ledWithButton()
    };

    const result = assignPins(request);
    
    const testPassed = result.success && Object.keys(result.assignments).length >= 2;

    results.push({
      test: 'Nano Every Compatibility',
      passed: testPassed,
      result: {
        assignments: result.assignments,
        boardSupported: true
      }
    });

    if (testPassed) passed++;
    else failed++;

  } catch (error) {
    results.push({
      test: 'Nano Every Compatibility',
      passed: false,
      error: String(error)
    });
    failed++;
  }

  // Test 6: Unsupported Board
  try {
    const request: PinAssignmentRequest = {
      boardId: 'nonexistent_board',
      components: testComponents.simpleLED()
    };

    const result = assignPins(request);
    
    const testPassed = !result.success && result.errors.length > 0;

    results.push({
      test: 'Unsupported Board Handling',
      passed: testPassed,
      result: {
        success: result.success,
        errors: result.errors
      }
    });

    if (testPassed) passed++;
    else failed++;

  } catch (error) {
    results.push({
      test: 'Unsupported Board Handling',
      passed: false,
      error: String(error)
    });
    failed++;
  }

  return { passed, failed, results };
}

/**
 * Generate test report
 */
export function generateTestReport(): string {
  const testResults = runPinAssignmentTests();
  
  let report = `Pin Assignment Algorithm Test Report\n`;
  report += `=====================================\n\n`;
  report += `Tests Passed: ${testResults.passed}\n`;
  report += `Tests Failed: ${testResults.failed}\n`;
  report += `Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%\n\n`;
  
  report += `Detailed Results:\n`;
  report += `-----------------\n`;
  
  for (const result of testResults.results) {
    report += `\n${result.test}: ${result.passed ? 'PASS' : 'FAIL'}\n`;
    
    if (result.error) {
      report += `  Error: ${result.error}\n`;
    } else if (result.result) {
      report += `  Result: ${JSON.stringify(result.result, null, 2)}\n`;
    }
  }
  
  return report;
}

/**
 * Validate specific pin assignment scenarios
 */
export function validatePinAssignmentScenarios(): {
  scenario: string;
  description: string;
  validation: boolean;
  details: any;
}[] {
  const scenarios = [];

  // Scenario 1: LED should get current limiting resistor
  const ledRequest: PinAssignmentRequest = {
    boardId: 'arduino_uno_r3',
    components: [{
      id: 'LED1',
      type: 'led_standard',
      position: [200, 200],
      rotation: 0,
      properties: {}
    }]
  };

  const ledResult = assignPins(ledRequest);
  scenarios.push({
    scenario: 'LED Current Limiting',
    description: 'LED should automatically get current limiting resistor',
    validation: ledResult.addedSafetyComponents.some(c => c.type === 'resistor_current_limiting'),
    details: {
      addedComponents: ledResult.addedSafetyComponents.map(c => c.type),
      assignments: ledResult.assignments
    }
  });

  // Scenario 2: Button should get pull-up resistor
  const buttonRequest: PinAssignmentRequest = {
    boardId: 'arduino_uno_r3',
    components: [{
      id: 'BTN1',
      type: 'button_tactile',
      position: [200, 200],
      rotation: 0,
      properties: {}
    }]
  };

  const buttonResult = assignPins(buttonRequest);
  scenarios.push({
    scenario: 'Button Pull-up',
    description: 'Button should automatically get pull-up resistor',
    validation: buttonResult.addedSafetyComponents.some(c => c.type === 'resistor_pullup'),
    details: {
      addedComponents: buttonResult.addedSafetyComponents.map(c => c.type),
      assignments: buttonResult.assignments
    }
  });

  // Scenario 3: Potentiometer should use analog pin
  const potRequest: PinAssignmentRequest = {
    boardId: 'arduino_uno_r3',
    components: [{
      id: 'POT1',
      type: 'potentiometer_linear',
      position: [200, 200],
      rotation: 0,
      properties: {}
    }]
  };

  const potResult = assignPins(potRequest);
  const potPin = potResult.assignments['POT1'];
  scenarios.push({
    scenario: 'Potentiometer Analog Pin',
    description: 'Potentiometer should be assigned to analog pin',
    validation: Boolean(potPin && potPin.startsWith('A')),
    details: {
      assignedPin: potPin,
      isAnalogPin: Boolean(potPin && potPin.startsWith('A'))
    }
  });

  return scenarios;
}
