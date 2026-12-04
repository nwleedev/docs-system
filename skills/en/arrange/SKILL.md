---
name: arrange
description: Identify a document’s purpose, research how its content should be organized, and rearrange the existing text to fit that structure. Use only when explicitly invoked.
---

## Determine the structure

Use this skill only when explicitly invoked. Organize a loosely structured draft around the purpose it serves.

Identify the document type, purpose, and intended use within the project. Examine the user's request, the document's own text, its references, and any excerpts as distinct sources of evidence. Ground the assessment in specific evidence from those sources.

If more than one interpretation is plausible, explain each interpretation and the evidence for it. Select an interpretation only when the evidence supports the choice. If the evidence is insufficient or conflicts, recheck the request and the project context. Explain what the available evidence establishes and what still needs to be confirmed. Present options when a choice is needed.

Once the purpose is clear, identify the intended readers and research what content the document should include, which elements are required, and how to order them. For a standalone text, use the text itself, the supplied explanation, and any provided reference files. Limit structural recommendations to the content and its sequence.

Give explicit project requirements priority. Then use the document’s purpose to decide which required and recommended elements belong in the structure. If project-specific guidance conflicts with a general recommendation, explain the conflict and present the options. Before rearranging the text, explain the document’s role, identify its essential content, and give an example of the proposed structure.

## Rearrange the existing text

Move sentences or phrases into the proposed structure. Ordinarily, keep the author’s wording intact and preserve the full text without summarizing or deleting it. Keep conditions and exceptions attached to the instructions they qualify. Preserve what each instruction refers to and the connections between statements, quotations, and sources.

You may add or remove headings and subheadings to suit the document’s purpose. Explain why each heading changed. If a heading contains information of its own, relocate that information so it remains in the document.

If an existing passage has no place in the proposed structure, pause and reconsider the structure. If passages repeat the same information, you may identify where the repetition occurs and suggest which passage to remove.

## Identify missing content

Compare the reorganized text with the essential content identified earlier. Keep a place for any missing material and tell the user what is missing. You can use `<blank>` to mark an empty section. If the document already uses that marker, choose one the reader can distinguish. Add a suggested example beside the gap only if the user explicitly requests examples.

After rearranging the document, compare it with the original to confirm that the text has been preserved.

## `nwc` blocks

A prompt or document may contain a block marked by `nwc` at the beginning and end. Move the sentences inside the block without changing their wording.

- If the block appears in the prompt, place its sentences in the relevant document.
- If the block already appears in a document, move its sentences to suitable locations within that document.

Remove the `nwc` markers after moving the sentences.

### Example

A prompt or document may contain the following text.

nwc

- Conduct a code review at each step of the plan.
- Research design references from multiple perspectives when designing the service.
- Research multiple algorithms when developing a strategy.

nwc
