// Plain-data description of a step, sent from main to the step_edit renderer.
// Main decides the wording; the renderer only turns segments into DOM elements.

export type StepPartView = {
  rowNumber: number
  position: string
  usedQuantity: number | null
}

export type StepSegment =
  | { kind: 'text'; text: string }
  // withQuantity: render "( <input> шт.)" after the part button
  | { kind: 'part'; part: StepPartView; withQuantity: boolean }
  | { kind: 'fixationRef'; value: number }

// One inner array per displayed line.
export type StepView = StepSegment[][]

export type StepPayload = {
  text: string
  view: StepView
}
