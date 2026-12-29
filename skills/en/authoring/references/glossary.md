# Creating and maintaining a project glossary

Record how to write and use each term in the project glossary. Specify the documents or situations to which each rule applies.

## Identify the applicable glossary

Check the `AGENTS.md` that governs the target document for a designated glossary. Resolve relative links from the file that contains them. `GLOSSARY.md` is an example filename.

Apply the shared rules if the project designates no glossary. If you cannot consult the designated glossary, report that and defer only the decisions that require its rules.

## Check usage and document rules

Compare relevant sources such as requirements, naming decisions, actual screens, API specifications, and source code to confirm what each term means and how it is officially written. If the term has been corrected before, check the wording before and after the change in Git and compare it with the correction request to understand why it changed. Follow the rules for [prohibited Korean expressions](../SKILL.md#prohibited-korean-expressions) to determine whether a Korean expression is permitted and where it may be used.

- **Official names and wording to preserve.** Record official names exactly as they appear and identify the UI element, API, or concept each name refers to. If UI text or a code identifier must stay verbatim, record the exact wording and explain where and why it must remain unchanged.
- **Additional expressions and forms the project prohibits.** Explain when and why the project prohibits each form. Suggest alternatives that fit actual usage. If an expression has multiple meanings, give alternatives for each meaning.
- **Abbreviations, shortened forms, and symbols.** Give the full names behind abbreviations and shortened forms, and explain what each symbol means. Specify the documents and conditions in which each may be used.
- **Exceptions to the prohibited Korean expressions.** If a form appears on the prohibited list, check whether it qualifies for an exception under the shared rules. Record the explicitly permitted form, its purpose, what it applies to, and the basis for permission. Use it only within that scope. For example, if `X축` and `Y축` are permitted for the horizontal and vertical directions on a chart, apply the exception only to that use. When comparing alternatives, state the actual comparison criteria, such as cost or response time.

When writing a glossary in Korean, prefer `공통` (common) for rules that apply uniformly to multiple entities and `공용` (shared) for resources used by multiple parties. Use `전역` (global) to specify technical scope, as in `전역 변수` (global variable).

Follow the existing glossary's format. In a new glossary, you may use Markdown to explain when the same expression is permitted and when it is prohibited.

## Review and update

- A correction to one document does not automatically change the glossary rules that apply to future documents. If the request only covers the glossary, leave existing documents as they are.
- Before updating glossary rules, check whether the project instructions, existing glossary, and checker configuration disagree about whether an expression is permitted. If the rules conflict and you cannot determine which one applies, ask the user.
- If the same expression repeatedly causes confusion across projects, recommend whether to add it to the shared list of prohibited expressions. Explain the context in which the confusion occurred, why it is difficult to prevent with project-specific rules, what adding the expression to the shared list would affect, and which exceptions would be needed. Update the skill only with approved changes.
