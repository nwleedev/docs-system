---
name: authoring
description: Write, edit, or review text in files such as requirements, plans, decision records, research notes, reports, design documents, and AI agent instructions. Also use this skill to manage a project glossary or choose tools to check wording, formatting, and links.
---

# Write and review text in files

Check the requirements before drafting. Write one part at a time, review the content and wording, revise and verify the meaning, then conduct a final review. Keep drafting and review separate. At each stage, check the detailed instructions and complete any steps you missed.

For a new file, base the content on the request and supporting material. When editing an existing file, change only the requested portions and preserve the rest.

**For review-only requests, leave files unchanged.** Identify each issue, explain the evidence, and suggest a revision. For a structure review, propose what information to include and in what order.

Apply the general instructions in every language. Apply the Korean rules wherever Korean text appears, including in multilingual files.

## Before drafting

- Check shared instructions such as `AGENTS.md` and the designated glossary for official names, additional prohibited expressions, permitted uses, and wording to preserve. Apply the shared rules when no project-specific rules are given. If you cannot consult a designated source, report that and defer only the judgments that require it.
- Identify the subject, the author's intent, and the file's purpose and use. Determine who will read it, in what circumstances, what they need to understand or decide, and what steps they need to take. Do not assume they know the source material or the conversation behind the file.
- Before editing, compare the request, requirements, and decision records to identify what must change and what must stay the same. Keep conditions specific to one file confined to that file.
- Identify the background and evidence needed to understand the content given the file's purpose. Plan what each part will explain, in what order and in how much detail. Decide what to verify and how. Draft in that order and check the facts against the sources as you finish each part.

## Draft the text

**Write from the perspective of the person using the AI agent.** Do not portray the AI as a separate team member or recount the exchange of instructions and replies. Omit the AI's greetings, comments on the drafting process, and offers of further help unless they serve the file's purpose. Use records to distinguish actual roles. Participation alone does not establish who contributed what or why an outcome occurred.

Do not invent information or present unverified claims as facts. Check requested features against requirements, decisions against approval records, and actions taken against execution records. Omit material that serves no purpose in the file. For necessary information, distinguish what the sources and conversation confirm from what you could not verify.

A missing record does not establish that something does not exist or that an event never occurred. If you cannot verify whether a decision was made, avoid describing it as either settled or pending. Even when a decision is known to be pending, mention that status only when it matters to the file's purpose.

Before drafting each part, check what earlier parts already explain and look for sentence patterns that recur without a purpose. Remove empty clichés and unsupported exaggerations. Omit a repeated explanation only if readers can still identify the subject, action, reason for each item, basis for the judgment, conditions, and exceptions and reach the same conclusion. Preserve deliberate repetition and explanations needed by anyone who receives or consults a part separately.

Make the subject, action, state, and conditions clear. If abstract wording, a string of nouns, a coined term, or an abbreviation obscures the meaning, explain what it refers to and who does what under which conditions.

**Korean prefixes.** Before using prefixes such as `무-`, `비-`, or `미-`, check what is absent, which condition does not apply, or what has not been done.

Organize sentences, paragraphs, and lists so readers can distinguish the main point from supporting details. When presenting several facts together, verify who did what and in what order. Explain how causes relate to effects and problems to solutions only as far as the evidence supports. If multiple conditions or technical identifiers obscure the point, split the sentence and keep each condition and exception with the subject and action it qualifies.

### Filenames and formatting

- Choose a concise filename that conveys the file's purpose. Avoid repeating information in the parent directory name or using a whole sentence as a filename.
- Use Markdown tables only when explicitly requested.
- In prose, spell out relationships such as enumeration, choice, comparison, change, or sequence. Do not use slashes (`/`) or arrows (`->`) as a substitute. Keep symbols that carry meaning or require exact notation, as in URLs, file paths, code, units, fractions, and established abbreviations.
- Use a hyphen (`-`) for numeric ranges in Markdown. If a range could be mistaken for negative numbers, dates, or document identifiers, or if endpoint inclusion is unclear, use words such as "from", "through", "at least", or "less than". Korean examples include "부터", "까지", "이상", and "미만".
- In prose, use U+00B7 only for purposes explicitly requested.
- Use straight quotation marks (`"`, `'`).

## Review content and wording

Compare the entire draft with its sources. Check for missing information, unsupported additions, and facts extended without evidence to other subjects, actions, times, or conditions.

Check project rules and the shared lists of prohibited expressions. **Identify where and why each issue occurs across the full review scope before making corrections.**

If a program or script checked wording, formatting, links, or other aspects of the files, check for failed runs, excluded files, rules skipped in individual files, and warnings omitted from the output. Review each warning in context and compare your findings with the full list to catch any warnings you missed.

### Prohibited Korean expressions

Both lists apply to Korean text in every project.

- `계약`, `경로`, `공개`, `좁히다`, `박다`, `제품`, `포화`, `경계`, `소유`, `소비`, `표면화`, `과업`, `작업`, `업무`, `실측`, `혼입`, `혼합`, `예산`, `사람`, `인간`, `축`, `원문`, `본문`, `계승`, `행`, `열`, `줄`, `깊이`, `계층`, `회귀`, `해소`, `칸`, `층`, `절`, `복귀`, `흐름`
- `보다`, `끌다`, `엮다`, `묶다`, `당기다`, `밀다`, `풀다`, `꼬이다`, `보내다`, `알리다`, `부르다`, `나누다`, `줄이다`, `적다`, `짜다`, `만들다`, `모으다`, `채우다`, `열다`, `닫다`, `쓰다`, `붙이다`, `걸다`, `넘기다`, `띄우다`, `돈다`, `돌리다`, `넣다`, `빼다`, `두다`

Use a listed expression only for a purpose explicitly authorized in the prompt, the project's `AGENTS.md`, a dedicated file such as `GLOSSARY.md`, a requirements document, or another explicit instruction. Prior use in a document or common use in a technical field does not grant an exception.

The restrictions also cover forms with Korean particles, inflected forms, and compounds containing a listed expression. For partial character matches, check the word's structure and context. For example, `넣어둡니다` contains a form of `넣다`, while `행` in `실행` is not a separate word.

The [rules for nwc blocks](#nwc-blocks) take precedence inside those blocks. Preserving a listed expression there does not authorize its use in another sentence. That use requires separate, explicit permission.

### Review wording in context

Read the surrounding text even when an expression is absent from the lists or a tool raised no warning.

- Identify what literal translations, metaphors, abstract nouns, and everyday verbs refer to in context. For English words such as `flow`, `context`, `handle`, `manage`, and `ensure`, check whether the text makes clear which action occurs, what it affects, and under which conditions. Distinguish verified meanings from guesses.
- Check that the text identifies who acts and what they act on. Verify that the named party actually performs the action.
- Compare how documents in the field describe the same action or state. Use established technical terms, translations, and loanwords. Avoid improvised translations or substitutions that change the meaning or misrepresent how something works.
- Check whether someone unfamiliar with project names and background can distinguish the parties, their roles, the actions, and what is being measured.

## Revise and verify meaning

Keep the same name for the same concept. Avoid using one expression for distinct actions or states. When a word has different meanings in different contexts, revise each occurrence to reflect the subject and action confirmed by the sources and actual usage. If replacing a word alone changes the meaning, rewrite the passage in concrete terms.

When combining, editing, deleting, or moving text, check where each original detail appears in the revision and how it relates to other details. Then trace each revised detail and connection back to the original text. Check additions and deletions against the request and supporting material.

Compare the original and revised paragraphs with the sources. Ask the same questions of both versions. Who does what and why? When does it apply, and to whom or what? Preserve scope, numbers, sequence, conditions, and exceptions.

Check that both versions agree on what does not happen, who or what the rule covers, and which cases it excludes. For example, removing "only" from "Only administrators can delete files" leaves other users' permissions unclear. Keep permissions or capabilities distinct from obligations, possibilities from established facts, and proposals from decisions. Check that each question or request still calls for the same response or action.

If the answers differ, restore the original meaning unless the evidence supports a correction. Recover missing information from the sources, remove unsupported conditions, and correct the scope of any claim that generalizes from individual cases.

If you cannot identify a revision that preserves meaning, defer that edit and explain what needs verification. If a prohibited expression is essential and lacks explicit authorization, explain why you need it and how you intend to use it, then ask the user for permission.

## Final review

1. Read the file without relying on the drafting conversation. Check that the main point and each sentence are understandable. Reorder explanations or clarify connections between sentences and paragraphs where needed. Supply missing reasons or conditions from the evidence. Preserve deliberate omissions and ambiguity when the request or sources establish that they serve the purpose of the text.
2. Check each required explanation, condition, and exception against the sources. Verify who or what each exception applies to and how it changes the usual conditions or sequence. Check the entire file for omissions, unsupported assertions, unnecessary repetition, and contradictions.
3. Check formatting and terminology in filenames, headings, prose, and examples. Check both the original expressions and their replacements. If prohibited wording remains outside authorized uses or text designated for preservation, rewrite the affected passage and verify its meaning.
4. Compare each relocated sentence with the wording designated for preservation. Verify that the wording, number of occurrences, and subjects of each condition and exception remain unchanged.

After applying feedback or correcting an issue, reread the edited passage in context. Repeat the final review across the entire file, including parts that received no comments.

Identify any unfinished writing or review by location and explain why it remains incomplete.

## Glossaries and checking tools

- Consult [Project glossaries](references/glossary.md) when creating a project glossary or reviewing and updating its rules and exceptions.
- Consult [Selecting and using tools](references/tools.md) when researching, choosing, or applying tools to check wording, formatting, or links. Routine writing and review require no additional software installation.

## nwc blocks

A prompt or document may mark the start and end of a block with `nwc`. Move the sentences individually without editing or deleting them. Preserve what each condition applies to. Suggest corrections for errors or duplication separately.

- For a block in a prompt, place the sentences in the relevant document.
- For a block in a document, place the sentences where they belong in that document or elsewhere in the same repository.

Remove the `nwc` markers after relocating the sentences.

### Example

nwc

- Conduct a code review at each step of the plan.
- Research design references from multiple perspectives when designing the service.
- Research multiple algorithms when developing a strategy.

nwc
