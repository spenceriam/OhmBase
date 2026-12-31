/**
 * Enhanced AI Flow with Intelligent Pin Assignment
 * Generates schematics and automatically assigns pins using board capabilities and component knowledge
 */

'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { generateSchematic, GenerateSchematicInput, GenerateSchematicOutput } from './generate-schematic-from-prompt';
import { assignPins, PinAssignmentRequest, PinAssignmentResult } from '@/lib/pin-assignment';
import { enhancePromptWithComponents } from '@/lib/knowledge/ai-integration';
import { Component, Connection, Schematic } from '@/lib/types';

const EnhancedSchematicOutputSchema = z.object({
  components: z.array(z.object({
    id: z.string(),
    type: z.string(),
    position: z.array(z.number()).length(2),
    rotation: z.number(),
    properties: z.record(z.any()).optional(),
  })),
  connections: z.array(z.object({
    id: z.string(),
    fromComponent: z.string(),
    fromPin: z.string(),
    toComponent: z.string().optional(),
    toPin: z.string(),
    wireColor: z.string(),
  })),
  pinAssignments: z.record(z.string()),
  addedSafetyComponents: z.array(z.object({
    id: z.string(),
    type: z.string(),
    position: z.array(z.number()).length(2),
    rotation: z.number(),
    properties: z.record(z.any()).optional(),
    reason: z.string(),
  })),
  warnings: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export type EnhancedSchematicOutput = z.infer<typeof EnhancedSchematicOutputSchema>;

const EnhancedSchematicInputSchema = z.object({
  description: z.string().describe('A description of the Arduino project'),
  boardType: z.string().default('arduino_uno_r3').describe('The Arduino board type to use'),
  currentSchematic: EnhancedSchematicOutputSchema.optional().describe('Current schematic state for modifications'),
  preferences: z.object({
    preferredPins: z.record(z.string()).optional(),
    avoidPins: z.array(z.string()).optional(),
    prioritizeComponents: z.array(z.string()).optional(),
  }).optional(),
});

export type EnhancedSchematicInput = z.infer<typeof EnhancedSchematicInputSchema>;

/**
 * Generate schematic with intelligent pin assignment
 */
export async function generateSchematicWithPinAssignment(
  input: EnhancedSchematicInput
): Promise<EnhancedSchematicOutput> {
  try {
    // Step 1: Enhance prompt with component knowledge
    const { enhancedPrompt, technicalNotes } = enhancePromptWithComponents(input.description);
    
    // Step 2: Generate initial schematic using AI
    const aiInput: GenerateSchematicInput = {
      description: enhancedPrompt,
      currentSchematic: input.currentSchematic ? convertToAIFormat(input.currentSchematic) : undefined
    };
    
    const aiSchematic = await generateSchematic(aiInput);
    
    // Step 3: Convert AI output to our internal format
    const components = convertAIComponentsToInternal(aiSchematic.components);
    
    // Step 4: Apply intelligent pin assignment
    const pinAssignmentRequest: PinAssignmentRequest = {
      boardId: input.boardType,
      components,
      preferences: input.preferences
    };
    
    const pinAssignmentResult = await assignPins(pinAssignmentRequest);
    
    // Step 5: Build enhanced output
    const result: EnhancedSchematicOutput = {
      components: [...components, ...pinAssignmentResult.addedSafetyComponents],
      connections: pinAssignmentResult.connections,
      pinAssignments: pinAssignmentResult.assignments,
      addedSafetyComponents: pinAssignmentResult.addedSafetyComponents.map(comp => ({
        ...comp,
        reason: getSafetyComponentReason(comp)
      })),
      warnings: [
        ...pinAssignmentResult.warnings,
        ...technicalNotes.map(note => `Technical note: ${note}`)
      ],
      recommendations: pinAssignmentResult.recommendations
    };
    
    // Step 6: Add any errors as warnings if pin assignment partially failed
    if (!pinAssignmentResult.success && pinAssignmentResult.errors.length > 0) {
      result.warnings.push(...pinAssignmentResult.errors.map(err => `Pin assignment issue: ${err}`));
    }
    
    return result;
    
  } catch (error) {
    // Fallback: return basic schematic without pin assignment
    console.error('Enhanced schematic generation failed:', error);
    
    const aiSchematic = await generateSchematic({
      description: input.description,
      currentSchematic: input.currentSchematic ? convertToAIFormat(input.currentSchematic) : undefined
    });
    
    const components = convertAIComponentsToInternal(aiSchematic.components);
    
    return {
      components,
      connections: convertAIConnectionsToInternal(aiSchematic.connections),
      pinAssignments: {},
      addedSafetyComponents: [],
      warnings: [`Pin assignment failed: ${error}. Using basic AI-generated connections.`],
      recommendations: ['Consider manually reviewing pin assignments for optimal performance.']
    };
  }
}

/**
 * Convert AI components to internal Component format
 */
function convertAIComponentsToInternal(aiComponents: any[]): Component[] {
  return aiComponents.map((comp, index) => ({
    id: comp.id || `comp_${index}`,
    type: comp.type,
    position: comp.position ? [comp.position.x, comp.position.y] : [100 + index * 100, 100],
    rotation: comp.rotation || 0,
    properties: comp.properties || {}
  }));
}

/**
 * Convert AI connections to internal Connection format
 */
function convertAIConnectionsToInternal(aiConnections: any[]): Connection[] {
  return aiConnections.map(conn => ({
    id: conn.id,
    fromComponent: conn.from.componentId,
    fromPin: conn.from.pin,
    toComponent: conn.to.componentId,
    toPin: conn.to.pin,
    wireColor: conn.color || 'gray'
  }));
}

/**
 * Convert enhanced schematic back to AI format for modifications
 */
function convertToAIFormat(enhanced: EnhancedSchematicOutput): GenerateSchematicOutput {
  return {
    components: enhanced.components.map(comp => ({
      id: comp.id,
      type: comp.type,
      position: { x: comp.position[0], y: comp.position[1] },
      rotation: comp.rotation,
      properties: comp.properties
    })),
    connections: enhanced.connections.map(conn => ({
      id: conn.id,
      from: { componentId: conn.fromComponent, pin: conn.fromPin },
      to: { componentId: conn.toComponent || '', pin: conn.toPin },
      color: conn.wireColor
    }))
  };
}

/**
 * Get reason why a safety component was added
 */
function getSafetyComponentReason(component: Component): string {
  switch (component.type) {
    case 'resistor_current_limiting':
      return 'Added current limiting resistor to protect LED from overcurrent';
    case 'resistor_pullup':
      return 'Added pull-up resistor to ensure reliable digital input reading';
    case 'resistor_pulldown':
      return 'Added pull-down resistor to prevent floating input state';
    default:
      return 'Added for circuit safety and reliability';
  }
}

/**
 * Validate and optimize pin assignments
 */
export async function optimizePinAssignments(
  schematic: EnhancedSchematicOutput,
  boardType: string = 'arduino_uno_r3'
): Promise<{
  optimizedAssignments: { [componentId: string]: string };
  improvements: string[];
  warnings: string[];
}> {
  const components: Component[] = schematic.components.map((c) => ({
    ...c,
    position: [c.position[0], c.position[1]] as [number, number],
  }));
  
  const pinAssignmentRequest: PinAssignmentRequest = {
    boardId: boardType,
    components,
    preferences: {
      // Try to improve on existing assignments
      preferredPins: schematic.pinAssignments
    }
  };
  
  const result = await assignPins(pinAssignmentRequest);
  
  return {
    optimizedAssignments: result.assignments,
    improvements: result.recommendations,
    warnings: result.warnings
  };
}

/**
 * Get pin assignment explanation for educational purposes
 */
export function explainPinAssignments(
  assignments: { [componentId: string]: string },
  boardType: string = 'arduino_uno_r3'
): string[] {
  const explanations: string[] = [];
  
  for (const [componentId, pinId] of Object.entries(assignments)) {
    const explanation = `${componentId} is assigned to pin ${pinId}`;
    
    // Add specific explanations based on pin type
    if (pinId.startsWith('D')) {
      explanations.push(`${explanation} (digital pin for on/off control)`);
    } else if (pinId.startsWith('A')) {
      explanations.push(`${explanation} (analog pin for variable input reading)`);
    } else if (pinId === '5V') {
      explanations.push(`${explanation} (5V power supply)`);
    } else if (pinId === 'GND') {
      explanations.push(`${explanation} (ground connection)`);
    } else {
      explanations.push(explanation);
    }
  }
  
  return explanations;
}

/**
 * Generate Arduino code template based on pin assignments
 */
export function generateArduinoCode(
  schematic: EnhancedSchematicOutput,
  boardType: string = 'arduino_uno_r3'
): string {
  const assignments = schematic.pinAssignments;
  const components = schematic.components;
  
  let code = '// Arduino code generated from schematic\n\n';
  
  // Pin definitions
  code += '// Pin definitions\n';
  for (const [componentId, pinId] of Object.entries(assignments)) {
    const component = components.find(c => c.id === componentId);
    if (component) {
      const pinNumber = pinId.replace(/[^0-9]/g, '');
      code += `const int ${componentId}_PIN = ${pinNumber}; // ${component.type} on ${pinId}\n`;
    }
  }
  
  code += '\nvoid setup() {\n';
  code += '  Serial.begin(9600);\n';
  
  // Setup pin modes
  for (const [componentId, pinId] of Object.entries(assignments)) {
    const component = components.find(c => c.id === componentId);
    if (component) {
      if (component.type === 'led') {
        code += `  pinMode(${componentId}_PIN, OUTPUT); // LED output\n`;
      } else if (component.type === 'button') {
        code += `  pinMode(${componentId}_PIN, INPUT_PULLUP); // Button input with internal pull-up\n`;
      }
    }
  }
  
  code += '}\n\nvoid loop() {\n';
  code += '  // Add your main code here\n';
  code += '  \n';
  code += '  delay(100); // Small delay for stability\n';
  code += '}\n';
  
  return code;
}
