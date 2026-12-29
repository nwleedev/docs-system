# Choose and apply tools for checking wording, formatting, and links

When a problem recurs, first check whether the existing setup can catch it. Adopt a new tool only if it is widely used, consistently maintained, and able to run the required checks in the current environment.

## Research candidates

1. Specify which checks to automate and which violations they need to catch. Inspect the existing tool configuration, CI, and Git hooks for the files checked, rules applied, exclusions, and output limits. Verify that the tools actually enforce the rules recorded in the glossary.
2. Research open-source tools that can run the required checks. You might compare Vale and textlint for terminology and style, CSpell for spelling and specified words, markdownlint and rumdl for Markdown formatting, and Lychee for broken links. pre-commit manages checks run by Git hooks. Look for other candidates that can solve the same problem.
3. Inspect the actual check configuration and CI of several different projects to see which documents they check and why. Compare download trends with evidence from projects that depend on the tool to assess how widely it is used.
4. Check the official repository for release frequency, bug fixes, responses to issues, review of outside contributions, and changes to supported environments. Use GitHub star counts and the date of the latest commit only as secondary indicators.
5. Verify that the tool runs on the operating systems the project supports and with its minimum supported runtime version. Compare package managers, licenses, whether the tool sends documents outside the local environment, execution time, and the cost of maintaining rules. Check whether it reports violations that existing checks already catch.

Defer adoption if there is too little evidence to assess usage or maintenance. Use the existing review process if no candidate meets the criteria.

## Compare tools on the same documents

For research-only requests, leave installations and configuration as they are. Compare the results of candidates that can run in the current environment with those of existing tools using the same material. Use actual Korean documents and example sentences when testing Korean wording checks.

Before running the checks, specify which rules should apply to each file. For each example, identify the rules it violates and the warnings you expect, including cases where no warning should appear. Compare the rules applied and warnings reported for each file with those expectations. Verify that each warning identifies a real violation. Check which passages the tool skipped, why it skipped them, and whether anyone reviewed them manually.

Test inflected forms, compounds, and unrelated words that share some characters with a term covered by a rule. For Korean, also test expressions with attached grammatical particles. For example, check whether the tool flags both "넣습니다" and "넣어둡니다". If it flags "실행" solely because it contains "행", record a false positive. For explicitly permitted expressions, compare uses within and outside the scope of the permission. Check wording designated for preservation and keep it verbatim even if the tool flags it.

Compare actual code, identifiers, and quotations marked up with backticks or quotation formatting with ordinary explanatory prose marked up the same way. Formatting alone does not qualify text for an exception. Check the purpose of each passage and what the rule permits.

Use the same Markdown renderer as the target document when comparing rendered output. In this Korean example, compare the rendering before and after replacing the tildes in the two ranges with hyphens. `배송 기간은 5~7일, 설치 기간은 9~11일이며, ~~방문 수령~~은 종료됐다.` After the change, only "방문 수령" (in-person pickup) should appear with strikethrough.

Verify that you can review the full results even for long documents. Compare the list of files to check with the files actually checked. Check the exit status and output limits, and distinguish the number of warnings displayed from the number omitted. If the omitted count is unavailable, leave it unknown.

- **Rule not applied.** The rule did not run on text it should have checked. Check file and passage exclusions and whether the rule is enabled.
- **Missed violation.** The rule ran but missed a violation. Check which conditions trigger a warning and which word forms the tool recognizes.
- **Warning omitted from output.** The tool detected warnings that the output limit kept from view. Rerun the check by file or paragraph to review every warning.
- **Warning left unreviewed.** A displayed warning was skipped during review. Read the flagged passage and surrounding sentences to determine whether to revise or keep the wording.

If a file was excluded, check the exclusion criteria. If the run failed, identify the cause. Rerun the checks. If you cannot obtain the full warning list or complete the checks or review, report what remains unverified and why. Review sentences with no warnings manually as well, using the applicable rules and the criteria in [Review wording in context](../SKILL.md#review-wording-in-context).

## Apply and verify the checks

**For research-only requests**, report examples of each candidate's use, its maintenance status, the comparison results, and the expected impact of adoption, with sources. List any checks you did not run separately.

**When asked to apply the tool**, install and configure it within the approved scope. Verify that the existing checks still run and that the new checks run in the supported environments.

You can configure clear-cut violations to fail the check and rules that require contextual judgment to produce warnings for review. When using automatic fixes, compare the meaning, wording designated for preservation, and formatting before and after the change.
