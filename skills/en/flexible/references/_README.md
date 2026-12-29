# Design documents

This directory holds requirements, research findings, approved decisions, and execution plans by topic. Review, investigate, plan, and verify within the scope of the request. Create documents when creation falls within that scope and report edits to existing documents.

## Files for each topic

```text
docs/designs/
  README.md
  <topic>-<nonce>/
    requirements.md
    references/
      <reference>.md
    decisions/
      <decision>.md
    plan.md
```

Record each topic's requirements in its `requirements.md`. Reuse the topic directory when work continues on the same subject. Add research notes, decisions, and a plan when the conditions below apply. Create directories when there is content to store in them and omit placeholder text.

## `requirements.md` records the desired result and constraints

Edit only the requested parts of the existing requirements document on the same topic. Create `requirements.md` if no such document exists or the request calls for a separate one. If the request calls for an empty file, leave it empty.

Describe the intended outcome and conditions to preserve in whatever form fits. Use a scenario or give an example of how to check completion where helpful. A fixed format, per-requirement headings, and identifiers are optional. Keep open questions separate from confirmed requirements if the answers could change the outcome, scope, constraints, or completion criteria. If a plan already exists, identify the affected steps. Update the requirements once the decision is confirmed.

### Examples

- **What to display when comments are disabled.** When an administrator disables comments and opens an existing post, the comments area displays a notice that comments are disabled. Existing comments are hidden.
- **An open question about flood repairs.** If a home floods, is it enough to compare quotes from several providers? Should the service accept requests for an immediate visit before the quotes arrive?

## `references/*.md` records research for later use

Write a research note when the findings will be needed for later planning or review. Record the question, the sources, and what each source establishes. When recommending an approach based on those findings, explain why they support it and what they leave unresolved.

### Example

- **Test sales of LEGO architecture sets.** At some Chicago stores, the architecture sets sold even though they cost more than other sets with the same number of pieces. The test sales leave open whether the sets would sell for the same price in other regions.

## `decisions/*.md` records approved choices and their rationale

Create a decision record when an approved choice affects what later steps involve or when they can start, and the reason for that choice needs to be recorded. Describe the decision to be made, the alternatives considered, the choice made, and why. Identify the steps it affects. Until a decision is approved, keep the options in research notes or record the open question.

### Example

- **Redesigning the home screen of Oregon's traffic management system.** Even a home screen change required testing and deploying the entire system, so regional traffic management centers waited a long time for the changes they needed. The Oregon Department of Transportation and the development team at Oregon State University chose to split the system into independently deployable services. They started by redesigning the home screen.

## `plan.md` records the order of steps, completion criteria, and progress

When documenting a plan, create or update `plan.md`. Summarize the intended outcome and constraints to preserve at the top, and link to `requirements.md` and any relevant decision records. Before confirming the plan, identify the steps that will meet and verify each requirement and constraint. Record the following for each step.

- What to change, what to do, and the request, requirement, or decision that supports it
- Why the step needs a previous step's deliverable or verification result, if applicable, and what deliverable this step should produce
- The verification method and pass criteria
- The current completion status, actual verification results and evidence, and remaining steps or conditions for resuming
- For a pending step, the decision or investigation result needed and what would allow you to confirm the step

Update progress after verifying a step or when execution stops. Mark steps complete only when they meet their pass criteria. Record the final verification result for each requirement and constraint covered by the request.

When the implementation approach changes, record why and identify the affected steps and checks. Mark a requirements change as pending if it still needs a decision. Once the change is confirmed, update `requirements.md` if you have permission to edit it, then update the plan.

### Example

- **Implementing a screen after prototype review and tool selection.** Mark screen implementation as pending while changes to the prototype are still undecided. Plan tool selection if it can proceed independently. Confirm the implementation step once the changes and tools are settled. For each agreed change, verify what the screen displays and what happens after each interaction.
