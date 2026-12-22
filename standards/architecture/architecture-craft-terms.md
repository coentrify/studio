# Architecture Craft Terms

The established terms of the crafts the architecture standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Defaults And Configuration](#defaults-and-configuration) - what a reusable thing asks of its adopter
- [Feature Gating](#feature-gating) - which application sees what
- [Folder Structure](#folder-structure) - how a workspace's files are grouped
- [Layering](#layering) - layers and the direction of their dependencies
- [Reuse](#reuse) - when shared code is earned
- [Strategic Focus](#strategic-focus) - where a project invents and where it follows best practice

## Defaults And Configuration

- convention over configuration - sensible defaults so an adopter decides only where it differs
- extension point - a place a consumer can override behavior without forking
- progressive disclosure - simple use by default, deeper options only when reached for
- sensible defaults - out-of-the-box values that work with no choices made

## Feature Gating

- allowlist - a gate that names who may see a feature, everyone else excluded
- deny by default - access refused unless a rule grants it
- fail closed - a gate that denies access when it meets a case it does not know
- feature flag - a switch that turns a behavior on or off without a deploy
- opt-in - a feature off until a gate names the application

## Folder Structure

- flat hierarchy - folders kept shallow, with nesting only where it earns its place
- monorepo - several applications and libraries in one repository
- package by feature - folders grouped by domain, such as orders or users
- package by layer - folders grouped by technical kind, such as components or services
- screaming architecture - a top-level structure that names the domain, never the framework

## Layering

- acyclic dependencies principle - module dependencies form no cycle
- container component - a component that wires data and state into presentational ones
- dependency rule - dependencies point one way, never from a lower layer up
- layered architecture - code split into layers, each with its own responsibility
- module boundary - a fixed line between layers or libraries, often checked by a lint rule
- presentational component - a component that only renders what it is given

## Reuse

- DRY - one place for each piece of knowledge
- duplication over the wrong abstraction - accepting copies until the shared shape is clear
- premature abstraction - shared code made before the cases that need it agree
- rule of three - extracting shared code only once a pattern has repeated
- shared kernel - code several applications share and change only in agreement
- wrong abstraction - shared code that bends with flags to fit callers it never fit

## Strategic Focus

- build versus buy - choosing whether to make a part or take an existing solution
- commodity - a part every product needs and none competes on
- core domain - the part that makes the product what it is, where invention goes
- generic subdomain - a part solved the same way everywhere, taken from best practice
- not invented here - rebuilding what an existing solution already covers

## Related

- [Craft Terms](../docs/craft-terms.md)
