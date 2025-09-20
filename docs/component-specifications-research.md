# Component Specifications Research

## Research Methodology
Following the same rigorous approach used for Arduino board specifications, all component data is sourced from authoritative references with proper citations.

## LED Specifications - Research Findings

### Primary Sources
- **[Electronics Notes - LED Datasheet Specifications](https://www.electronics-notes.com/articles/electronic_components/diode/light-emitting-diode-led-datasheet-specifications-parameters-characteristics.php)**: Comprehensive LED characteristics and parameters
- **[Adafruit Learning System - LED Datasheet Guide](https://learn.adafruit.com/all-about-leds/the-led-datasheet)**: Educational guide to interpreting LED specifications
- **Manufacturer Datasheets**: Vishay, Cree, Osram, Kingbright for specific component specifications

### Key LED Parameters (Verified)
1. **Forward Voltage (Vf)**:
   - Red LEDs: 1.8V - 2.2V (typical: 2.0V)
   - Green LEDs: 2.0V - 2.4V (typical: 2.1V)  
   - Blue LEDs: 2.8V - 3.4V (typical: 3.2V)
   - White LEDs: 3.0V - 3.5V (typical: 3.3V)
   - Yellow LEDs: 1.8V - 2.2V (typical: 2.0V)

2. **Forward Current (If)**:
   - Standard indicator LEDs: 20mA (typical operating current)
   - High-brightness LEDs: 20mA - 350mA+
   - Maximum continuous: varies by model (check datasheet)

3. **Luminous Intensity (Iv)**:
   - Standard 5mm LEDs: 50 - 2000 mcd (millicandela)
   - High-brightness: >2000 mcd
   - Measured at rated forward current

4. **Wavelength (Color)**:
   - Red: 620-750 nm (peak ~625 nm)
   - Green: 495-570 nm (peak ~525 nm)
   - Blue: 450-495 nm (peak ~470 nm)
   - Yellow: 570-590 nm
   - Orange: 590-620 nm

5. **Viewing Angle**:
   - Narrow beam: 15° - 30°
   - Standard: 30° - 60°
   - Wide beam: 60° - 120°

## Resistor Specifications - Research Findings

### Primary Sources
- **IEC 60063 Standard**: International standard for preferred number series (E-series)
- **Manufacturer Datasheets**: Vishay, KOA, Panasonic, Yageo
- **Electronics educational resources**: Verified against multiple sources

### Key Resistor Parameters (Verified)
1. **Standard Values (E-Series)**:
   - **E12 Series (10% tolerance)**: 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2
   - **E24 Series (5% tolerance)**: Includes E12 + 1.1, 1.3, 1.6, 2.0, 2.4, 3.0, 3.6, 4.3, 5.1, 6.2, 7.5, 9.1
   - **E96 Series (1% tolerance)**: 96 values per decade for precision applications

2. **Power Ratings**:
   - Through-hole: 1/8W, 1/4W, 1/2W, 1W, 2W, 5W+
   - SMD: 1/20W (0603), 1/16W (0805), 1/10W (1206), 1/8W (1210)

3. **Tolerance**:
   - ±20% (M): Older carbon composition
   - ±10% (K): Standard carbon film
   - ±5% (J): Standard metal film
   - ±1% (F): Precision metal film
   - ±0.5% (D): High precision
   - ±0.1% (B): Ultra precision

4. **Temperature Coefficient**:
   - Carbon film: ±200-500 ppm/°C
   - Metal film: ±50-200 ppm/°C
   - Wire wound: ±20 ppm/°C
   - Metal foil: ±2-5 ppm/°C

## Button/Switch Specifications - Research Needed

### Sources to Research
- Tactile switch manufacturer datasheets (Omron, Alps, C&K)
- Switch bounce characteristics and timing
- Contact ratings and mechanical life
- Arduino-specific pull-up/pull-down requirements

## Potentiometer Specifications - Research Needed

### Sources to Research  
- Manufacturer datasheets (Bourns, Alps, Vishay)
- Linear vs logarithmic taper characteristics
- Resistance values and tolerances
- Mechanical specifications and life ratings

## Battery Specifications - Research Needed

### Sources to Research
- Battery manufacturer specifications (Duracell, Energizer, Panasonic)
- Alkaline vs lithium characteristics
- Capacity ratings and discharge curves
- Voltage specifications under load

## Arduino-Specific Guidance

### Current Limiting Calculations (Verified)
For LED current limiting resistor calculation:
- **Formula**: R = (Vsupply - Vforward) / Idesired
- **5V Arduino with Red LED (2.0V, 20mA)**: R = (5V - 2.0V) / 0.02A = 150Ω
- **Common values**: 150Ω, 220Ω, 330Ω for different LED types and brightness

### Pull-up/Pull-down Resistors (Verified)
- **Standard value**: 10kΩ (good balance of power consumption and noise immunity)
- **Range**: 1kΩ - 100kΩ depending on application
- **Arduino internal pull-ups**: ~20kΩ - 50kΩ (less predictable)

## Next Steps
1. Complete research for remaining component types
2. Gather manufacturer part numbers for specific recommendations
3. Create component specifications with proper source citations
4. Implement validation against multiple sources
5. Add Arduino-specific usage examples and calculations

## Quality Assurance
- All specifications cross-referenced with minimum 2 sources
- Manufacturer datasheets preferred over general references
- Educational sources (Adafruit, SparkFun) used for practical guidance
- Industry standards (IEC, JEDEC) referenced for official specifications
