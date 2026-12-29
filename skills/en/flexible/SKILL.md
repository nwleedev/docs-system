---
name: flexible
description: Use when reviewing or drafting requirements or when writing or updating an execution plan. Confirm the intended outcome and constraints, then specify the order and verification method for steps with defined completion criteria.
---

# Review requirements and plan the work

- **Review only.** Provide the requested assessment and its evidence in the response. If the evidence is insufficient to reach a conclusion, state what you confirmed and what information you still need.
- **Draft or revise requirements.** Reflect the confirmed intent and constraints in the author's wording and structure. Describe the requirements in whatever form fits, using scenarios where helpful.
- **Plan or execute.** When requested, write a plan or review the existing plan using the criteria below. Execute confirmed steps with satisfied prerequisites only when execution is requested.

Create or modify files only when that work falls within the request.

## Check the current state and prior decisions

If there is a repository, start at its root. Find the relevant documents and documentation rules, and follow those rules. If the request calls for maintaining a record and no documentation rules exist, you may propose creating `docs/designs/README.md`. Copy the full [design documentation guide](references/_README.md) into that file only after getting approval. Use attachments and prompts as reference material and keep them out of the repository.

Identify the intended outcome and constraints to preserve in the request, existing requirements, and approved decisions. Review actual usage when it helps clarify what a requirement means or whether it is met. Check what outcome is needed when inputs or user choices differ or when a feature fails. Use the relevant code, tests, change history, and documents to establish current behavior and what has changed. If you need more evidence to establish a technical fact, consult external sources that apply to the project's versions and runtime conditions.

Compare the observed results or deliverables with the completion criteria to determine whether the requirements are met. When reviewing claims about a cause or a completed fix, distinguish observations, possible causes, proposed fixes, and verification results from actual execution. State what each piece of evidence establishes.

## When to confirm a step

Use the request and related materials to answer the following questions. Confirm a step once you can decide whether to proceed and what the step involves.

1. **Intended outcome.** What behavior or deliverable is needed, and under what conditions?
2. **What to change and constraints.** What needs to change, and what must stay in place? If the outcome depends on where the change applies, identify the users, data, and scenarios it covers.
3. **Completion criteria.** What result or deliverable will show that the step is complete? Check which existing features must remain compatible and which conditions must hold even on failure.

Before including a change the request does not specify, check whether the requested outcome and constraints can be met without it. If they can, omit the change. If they cannot, identify which requirement makes it necessary. A request or approved decision must support adding, limiting, or removing a feature or changing when it is available.

- **Decisions needed.** If the outcome, scope, constraints, or completion criteria remain unclear or conflicting after comparing the requirements with approved decisions, or if a technical constraint prevents you from meeting the request, explain when the problem occurs and what it affects. If a choice is needed, explain how each option would change the outcome and ask for a decision. Mark only the steps that depend on the decision as pending.
- **Questions to investigate.** If a fact you have yet to verify could change what a step involves, when it runs, or how you judge completion, say what to check and how. Confirm steps that depend on that fact after verifying it. If several approaches meet the same requirements, choose one based on the evidence and constraints.
- **Requirements already met.** Show the evidence that the completion criteria are met and omit unnecessary changes. Include existing features and constraints affected by the planned changes in verification.

### Examples

- **Ask which results to export.** "I want to download my book search results as a file." The current page shows 10 of the 12 matching books. Ask, "Should the file contain the 10 books on this page or all 12 matches?" You can check what the current export includes while waiting for an answer. Confirm the export scope and completion criteria after getting the answer.
- **A booking confirmation for a fictional workshop.** If the booking number must appear once the booking is confirmed even when printing fails, display it regardless of whether printing succeeds. If the requirements and approved decisions leave it unclear whether to display the number on print failure, ask, "Should the booking number still appear if printing fails?" Plan or implement email delivery only if a requirement or approved decision supports it.
- **Plan a change from existing materials.** The request is to combine the Windows and macOS installation instructions into one guide. Compare the preparation steps and installation commands. Plan to describe shared steps once and present the commands that differ under the relevant operating system.
- **Check whether the existing export meets the requirement.** If the request is to export all 12 matching books, compare the titles on both pages with a file generated by the existing export. If the file contains all 12 books, explain how to generate it and report what you verified.

## Write the plan

1. State the intended outcome and the constraints to preserve. Before confirming the plan, identify the steps that will meet and verify each outcome and constraint, and explain how. For each step, explain what to change and what to do. Identify the request, requirement, or approved decision that supports each change. Link to the relevant passages when source documents exist.
2. Order the steps by identifying which decisions or actions depend on a deliverable or verification result from an earlier step. Apply prerequisites only to the steps that need those results. For pending steps, record the open question or investigation and what would allow you to confirm the step.
3. Specify each step's expected deliverable, verification method, and pass criteria. In the final verification, check the actual changes against the request and approved decisions. Compare behavior and results before and after the changes to verify that every requirement and constraint is met.

### Examples

- **Plan to combine two installation guides.** The two READMEs share the same preparation steps but use different installation commands. The commands and their order must stay intact, and both READMEs must link to the combined guide.
  1. Describe the shared preparation steps once in the new guide and list the installation commands by operating system. Compare the new guide with the original documents to verify that each operating system's commands and their order are preserved.
  2. Replace the duplicate instructions in each README with a link to that operating system's section in the combined guide. Follow the link from each README and verify that it shows the correct installation commands.

## Carry out and update the plan

When starting or resuming execution, consult the requirements, prior decisions, and latest plan. Compare recorded progress with actual deliverables or verification records. Proceed with confirmed steps whose prerequisites are met.

After verifying a step or when execution stops, record its completion status, actual verification results and evidence, remaining steps, and conditions for resuming in the plan. If you provided the plan in the conversation, report progress there. Mark steps complete only when they meet their pass criteria. Use the final verification to determine whether the work is complete.

- **Implementation changes.** When changing the approach within the confirmed requirements, record the new facts and the reason for the change. Update the affected steps, prerequisites, and checks.
- **Requirements changes.** If the outcome, what to change, a constraint, or a completion criterion changes, explain the change and identify the affected steps and checks. Use the request as the source for any change it explicitly states. If a decision is needed, follow [When to confirm a step](#when-to-confirm-a-step) and pause only the affected steps. Once the change is confirmed, update the requirements document first if you have permission to edit it, then update the plan. If there is no requirements document or it cannot be edited, explain the confirmed change in the conversation and update the plan.

Rerun checks whose results are invalidated by an implementation or requirements change.

### Examples

- **A link breaks after the guide moves.** If moving the guide invalidates the relative link to the existing configuration example, add a step to fix the link. Follow the link from the guide and verify that it opens the original example file.
- **The requested outcome changes.** If the request changes to keeping the installation instructions in both documents and making them easy to find from the repository home page, stop merging the documents. Check what has already changed. Revise the plan to preserve the existing installation steps in each README and link to both READMEs from the home page.

## Draft or revise a requirements document

First check for an existing requirements document on the same topic. Create a file if there is no such document or if the request explicitly calls for a separate one. Otherwise edit only the requested parts of the existing document.

If you need a new file and the repository uses the layout described in `docs/designs/README.md`, you can use the command below to create a topic directory and an empty `requirements.md`. Run it from the skill directory with Node.js 22.0.0 or later. Add content if the request also calls for a draft.

```sh
node scripts/requirements/create.mjs --repo <repository-root> --topic <topic-slug>
```

Use `--help` on its own to see the required arguments and what to check if the command fails. Run the script only when creating a file. Create directories for research and decisions when you have records to put in them.
