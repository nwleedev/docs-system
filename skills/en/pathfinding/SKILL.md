---
name: pathfinding
description: Use when learning a topic directly from primary sources such as official documentation and research papers. Derives a single-level learning sequence from the end goal, refines the sequence progressively as work unfolds, saves PDFs to a temporary file location for verification, and provides direct quotes, source location links, and explanations.
---

# Design a primary-source learning sequence and quote guide

Derive the learning sequence needed to reach the end goal of a given project or topic, and guide direct verification of concepts through excerpts from source documents and location links. Focus on learning directly from selected sources and determining what applies to the current project, rather than writing an execution plan or comparing implementation designs.

## Confirm learning goals and manage the sequence

Identify the topic, already-known concepts, and the final goal to understand or apply from the request. If the request alone is not enough to determine the learning order or explanation depth, ask for the information needed to decide.

Work top-down. Identify the concepts and prerequisites required to reach the end goal and split the procedure into a numbered, single-level list. Do not use nested lists when splitting steps.

Keep upcoming steps that have not started yet at a high level, and expand only the active step in detail. Include these four items for every step:

- Step title and status (`Done`, `In progress`, `New`, `Planned`)
- Target level of understanding or application for this step, along with concepts or topics excluded at this stage
- Where this knowledge will be used in the current project
- Self-check questions to verify readiness before moving to the next step

As knowledge gaps or prerequisites surface while learning or applying concepts to the project, insert a step covering each gap or prerequisite at the current position or immediately before it, keeping the list single-level and reordering the full sequence continuously. When reordering, keep existing step titles unchanged to avoid confusion from shifted numbers, and summarize which steps were added or split and where. Compress completed steps to one-line summaries and keep the end goal fixed at the top of the list.

## Select learning sources

Choose sources that match the current step's goal and current proficiency. Prioritize primary sources where claims can be checked directly, such as official documentation, standards, research papers, and original source code.

Depending on current proficiency, separate and combine onboarding sources (official guides, official tutorials, representative examples) with verification sources (standards, API references, research papers, original source code). When a target version is specified, select sources for that version. Distinguish published versions of papers from preprints, and reflect any confirmed corrections or retractions in the explanation. When multiple sources are selected together, compare versions, preconditions, and conflicting recommendations and reflect the differences in the explanation.

### Examples

- **UI design**: Do not collect only finished screens from a single industry. First separate reference types into domain characteristics and context of use, information architecture and navigation with usage scenarios, information presentation and data visualization, interaction with motion and accessibility, visual style and tone, and design systems with component specifications. Verify domain characteristics and context of use from the same industry's operating rules, regulatory documents, live screens, and official help, and compare cross-domain examples for industry-independent types such as information presentation and visual style. Prioritize official platform guidelines (Apple HIG, Material Design, and similar), accessibility standards (W3C WCAG), and official design system and design token specifications, and verify state transitions, design tokens, and accessibility attributes that static images cannot show directly in live screens or official specifications.
- **Research**: Select peer-reviewed published papers, systematic literature reviews (survey papers), and standard textbooks. Rather than following every reference in a single paper indefinitely, map the field from survey papers first, then set a tracking depth limit and select only commonly cited papers directly required to understand the premises or formulas of the current step. When explaining a paper written in another language, quote definitions, formulas, experimental conditions, figures, and limitations verbatim in the original language for verification, pair technical terms with their original-language form on first mention, and distinguish observed facts recorded in the paper from the authors' interpretations and added background explanations.
- **Programming**: Select language and protocol specifications, official API references, and source code, tests, and release notes from official repositories. Compare official specifications with actual implementation code instead of summary blogs or outdated examples, and verify API changes or deprecations in official migration guides.
- **Writing**: Select international standards and official style guides by document type (ISO 24495-1, Diátaxis, Google Developer Documentation Style Guide, RFC 2119, conference or journal submission guidelines, and similar) alongside official sample documents of the same type. To avoid mixing incompatible document types in one document, establish the audience, document purpose, action or decision expected from the reader, verified facts and sources, and excluded topics first. Check the style guide text itself for rules that exclude unverified stock modifiers and filler phrases that add no meaning.
- **Trading**: Select exchange market microstructure documents and official API specifications, regulatory filings (SEC EDGAR, DART, and similar), official central bank and statistical agency indicators, and quantitative finance research papers. Prioritize raw data structures for exchange order books, trade records, filings, and macroeconomic indicators, along with statistical validation, transaction costs, slippage, and risk management methods, over widely circulated turnkey trading strategies or indicator summaries. When evaluating a strategy or hypothesis, check post-publication return decay, backtest overfitting from multiple testing, and live execution constraints together.

## Download temporary files and record sources

For file-based sources such as PDFs, download the original file to a temporary file location using a method permitted by the provider. Use a user-specified path if provided. Otherwise follow the agent's or repository's temporary file rules. In repositories without a temporary file rule, save files in a directory excluded from Git tracking.

Open saved files or inspect viewed web pages to confirm that the required text and document version match. Record the title, original URL or DOI, identifiable version or publication date, verification date, and temporary file path when a file was saved.

If saving a PDF fails or terms of use restrict downloading, look for an alternative downloadable source. If none is available but the original document was viewed directly, verify quotes against the viewed text and state why the file could not be downloaded. If the source cannot be viewed at all, report the failed source and the reason.

## Direct quotes and explanations

Select short excerpts needed for learning within the source's terms of use and quotation limits. Verify spelling and punctuation against the saved file or directly viewed original document.

Place each excerpt in a quote block with its source and in-document location. Specify section headings for web pages, page numbers for PDFs, and the version or commit and line numbers for source code. If a PDF's printed page number differs from the viewer's page number, include both. When text from a scanned PDF is extracted with OCR, quote directly only passages verified against the page image.

Follow each quote with an explanation tailored to current proficiency. Explain what the passage means, its conditions of applicability, why it is needed at the current learning step, and how to apply it in the project. Label any added translation explicitly as a translation.

## Source location links and built-in browser use

When presenting multiple sources at once, attach a highlight or location fragment to each source URL so the reader can click the URL directly without disrupting reading order. Do not automatically switch the built-in browser view.

Use the built-in browser only as a fallback when direct browser viewing is requested for a specific source or when verifying in advance whether a fragment link scrolls to and highlights the intended passage on a dynamic page.

### Web pages

Attach a Text Fragment (`#:~:text=…`) to the original web URL (`http` or `https`) of the verified edition to target the quoted passage.

- Match a contiguous passage whose spelling, spacing, and punctuation match the viewed text exactly.
- Percent-encode literal `-`, `,`, and `&` as `%2D`, `%2C`, and `%26`, and UTF-8 percent-encode spaces and non-ASCII characters.
- For long quotes, target only the start and end phrases within the same block-level element using `textStart,textEnd`.
- If the web page has an element anchor (`#section-id`), combine it as `#section-id:~:text=…` so the browser falls back to that element when text matching fails. Because text matching still starts from the top of the document even with an element anchor, add context (`prefix-` or `-suffix`) when the same phrase appears earlier in the document.
- When presenting multiple quotes, provide one link targeting the matching passage for each quote block.
- If `Document-Policy: force-load-at-top` or dynamic rendering may prevent Text Fragments from working, note the limitation and provide a distinct search phrase from the body text.

### PDFs

For online PDFs, append `#page=N` (and `#search=` where the viewer supports `#search=`) to the original URL to link directly to the quoted page. For local temporary PDFs, provide the saved file path alongside the excerpt so the quoted page can be checked directly.

When browser viewing is requested, open the quoted page of the saved PDF or the same edition of the original PDF in the built-in browser.

## Step check and wrap-up

If a fragment link does not work or the built-in browser is unavailable, state the reason for each source and provide fallback location cues (original URL, in-document location, and a distinct search phrase from the body text).

After explaining the current step, use the self-check questions to verify understanding and readiness to apply the concepts in the project. Based on the responses, move to the next step or insert newly identified prerequisites and subtopics into the single-level list and reorder the sequence.

If temporary files were saved, explain whether to keep or delete the files once learning is complete.
