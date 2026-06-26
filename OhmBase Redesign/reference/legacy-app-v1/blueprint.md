# **App Name**: Arduinomatic

## Core Features:

- AI Schematic Generation: Utilize the AI prompt bar with a Gemini-powered tool to translate natural language descriptions into proposed Arduino schematics. This generates intelligent suggestions, refining the circuit design iteratively based on user feedback.
- Component Palette: A categorized, draggable component palette featuring Boards, Input, Output, Power, and Passive components. Components are displayed as preview cards enhanced with hover effects for easy selection.
- Schematic Canvas: An SVG-based canvas with grid snapping functionality and zoom controls for detailed schematic creation. This ensures precise alignment and readability of circuit designs.
- Smart Interactions: Enable intuitive component interactions such as click-to-select, drag-to-move, and right-click context menus, alongside double-click property editing. Includes ghost previews for move operations.
- Project Management: Allow users to save their work to their browser's local storage, download it as a .json file to their hard drive, or upload it for cloud saving.

## Style Guidelines:

- Primary color: Vibrant cyan (#0EA5E9), inspired by Linear.app, creates a modern and engaging interface. Secondary white (#FFFFFF) and gray (#6B7280).
- Background color: Pure black (#000000) with a subtle desaturated cyan grid pattern overlay (rgba(14, 165, 233, 0.03)).
- Accent color: Complementary orange (#F97316) creates emphasis on interactive elements, such as highlights and calls to action.
- Font pairing: 'Space Grotesk' (sans-serif) for headers, and 'Inter' (sans-serif) for body text provides a modern and readable interface.
- Full-screen layout (100vh) with a left sidebar (250px) for the component palette, a central canvas area, and a right sidebar (300px) for the properties panel. The top bar (60px) contains project actions. Follows a structure inspired by Figma.
- Subtle transitions of 200ms with a cubic-bezier(0.4, 0, 0.2, 1) timing function provide a smooth and engaging user experience.