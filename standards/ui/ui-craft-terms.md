# UI Craft Terms

The established terms of the crafts the ui standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Component Design](#component-design) - pure, reusable building blocks
- [Design Review](#design-review) - checking the build against the design
- [State Communication](#state-communication) - showing every state the user cares about
- [User Journeys](#user-journeys) - the screen as a path of questions
- [Visual Grouping](#visual-grouping) - structure that reads before words

## Component Design

- BEM - a class naming scheme of block, element and modifier
- component library - a shared set of components a workspace builds its screens from
- content projection - a component taking markup from its consumer into a slot
- design system - the shared components, tokens and rules a product's look comes from
- extract component - a refactor that moves markup into a shared component, its look unchanged
- presentational component - a component that only renders its inputs and emits events, holding no app data
- prop drilling - passing data through layers of props, which slots avoid
- semantic variant - a variant input named by purpose, such as `tone` or `severity`, never by color
- slot - a named region of a component the consumer fills
- story - one rendered state of a component in the styleguide
- styleguide - a catalog page per component showing its variants and states
- view model - data shaped for display, mapped from domain values in the app layer

## Design Review

- breakpoint - a viewport width where the layout changes
- contact sheet - many screenshots tiled into one image for a quick review
- design QA - comparing the build to the design before calling it done
- pixel-perfect - matching the design's colors, spacing and type exactly
- side-by-side comparison - the design and the build captured at one view and compared
- visual parity - a refactor that renders exactly as before
- visual regression - an unintended change in how a screen looks

## State Communication

- affordance - a cue that shows what a control does and whether it can be used
- disabled state - a control shown inert, with its reason told
- empty state - the screen for no data, distinct from an error or a load
- error state - the screen for a failure, never shown as empty
- inline validation - an error shown at the field it concerns
- loading state - the screen while data is on its way, such as a skeleton or a spinner
- skeleton screen - a placeholder in the shape of the content to come
- toast - a short message that appears and closes on its own
- usability heuristics - Nielsen's ten rules for usable interfaces, visibility of system status first
- visibility of system status - the interface always telling the user what is going on

## User Journeys

- cognitive walkthrough - walking a screen step by step as a first-time user would
- foreshadowing - a deliberate hint of what lies ahead, vague until it pays off
- information scent - cues that tell a user whether a path leads to the goal
- mental model - what the user believes about how the product works
- progressive disclosure - showing what a step needs and revealing the rest as the user goes on
- user flow - the sequence of screens and actions toward one goal
- user journey - the user's path through the product, with the user's goals and questions at each step

## Visual Grouping

- common fate - elements that move together read as one group
- common region - elements inside one boundary read as one group
- figure-ground - the separation of what stands out from its background
- Gestalt principles - the rules by which the eye groups elements
- proximity - elements close together read as one group
- similarity - elements that look alike read as one group
- squint test - blurring a screen until no word reads, to see whether its groups still show
- visual hierarchy - the order in which a screen's elements draw the eye
- whitespace - the empty space that separates groups

## Related

- [Craft Terms](../docs/craft-terms.md)
