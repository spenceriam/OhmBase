### Summary
Multiple drag-and-drop and canvas visual issues observed.

### Problems
1. Cannot drop a component after dragging: the component stays stuck to the cursor.
   - Expected: on mouseup, the component is dropped at the cursor position.
2. Pin points are visible while dragging a new component or moving an existing one.
   - Expected: hide pin indicators during drag operations to avoid visual noise.
3. A red border is visible around the canvas (debug viewport outline).
   - Expected: remove/hide the red border in normal use.
4. Dragging in an Arduino board shows a square box artifact.
   - Expected: only the board SVG should render; no extra box/placeholder should appear.
5. Pressing Escape while dragging (new or existing) does not cancel the drag.
   - Expected: Esc cancels the current drag/placement.

### Steps to Reproduce
- Start the dev server (Next.js 15.3.3 with Turbopack).
- Drag components from the left sidebar onto the canvas and move them around.
- Observe stuck dragging, visible pin points during drag, canvas red border, Arduino square artifact, and missing Esc cancel.

### Environment
- App: OhmBase (Next.js 15.3.3)
- Browser: Desktop (recent)

### Acceptance Criteria
- Components drop reliably on mouseup.
- Pin points hidden during drag; shown when idle/ready to connect.
- Canvas red border removed (only intentional visuals remain).
- No extraneous square/box when placing Arduino board.
- Esc cancels active dragging or new placement cleanly.
