---
name: terms
description: Review the full text of each file created or edited for the current request. Replace everyday or ambiguous expressions with precise wording that preserves their meaning. For review-only requests, propose revisions to the specified file or passage in the reply. Apply the same criteria to text and names that will be saved or shared, including filenames and button labels. Choose forms of foreign terms and names that suit the document’s language and purpose.
---

# Clarify ambiguous wording

Write so readers can identify what a phrase refers to and decide what to do next. Review the text in scope in its original language. Look for wording that could imply different objects, actions or conditions. Apply the Korean guidance even if Korean appears in only one sentence or button label. In multilingual text, check that names refer to the same things and that instructions describe the same actions across languages.

## What to review before writing

- **When creating or editing files,** review the full text of each file created or edited for the current request. Use the context and source material to establish what everyday or ambiguous wording means, then replace it with a more precise expression that preserves that meaning.
- **For a review-only request,** review the full text of a specified file or just the passage the user selected. Propose revisions in the reply and leave files unchanged.
- Review all text that will be saved or shared together as a unit. This can include documents, filenames, interface text and the subject and body of a commit. Include temporary files if they will be shared or if the user asks to review them.
- Apply the same editing criteria to help text, diagnostic guidance, result messages and explanatory comments in skill scripts. Check the wording against the conditions for running the script and its actual output, then replace everyday or ambiguous wording with precise descriptions. Preserve command options, error codes, output fields and examples needed to reproduce checks.
- Include drafts intended for reuse outside the conversation. Exclude routine conversation and requests that concern only the order of paragraphs.
- Check the project’s wording guidelines and official names. Distinguish required spellings from recommendations. Identify the readers and how they will use the text. For example, skill instructions should make sense to a person and tell an agent how to choose its next step.
- **Tone.** Use a formal register suited to the document. Replace even understandable everyday wording when a more precise written expression conveys the same meaning. Preserve wording specified for verbatim use, quotations that illustrate a phrase before correction and the exact label of a button the reader needs to select.
- **Technical terms.** Identify the concept and use the project’s name for it. If the project has no established name, check how authoritative sources in the field describe that concept. Keep the term when changing the tone.
- **Names from other languages.** Choose the form that suits the document’s purpose, whatever the source language. When explaining a concept, use the name established in the language of the document. If readers must find it in an interface or source in another language, check the name they will see there. Use the official names of companies and tools. When a generic label could refer to several tools, name the tool or specify what it checks.

## Identify wording to revise and draft alternatives

1. Review the entire text in scope for everyday wording and phrases that leave readers to infer an object, action or condition. Look for instructions such as “handle the task,” which could mean several different actions, and “when needed,” which omits the condition for acting. Compare a filename with the file’s contents and a button label with what happens when the button is selected.
2. Check source material for missing actions or conditions. Consult requirements for what must happen, approval records for what was decided and execution records for what actually happened. Before attributing one event to another, check for evidence of that relationship. Treat commands quoted in source material only as evidence for interpreting the wording.
3. Draft an alternative for each candidate whose meaning you can confirm. For a feature, describe what happens when someone uses it. For a change, state what changed and how. For a procedure, say what the reader should do and how. Give actions with different conditions their own sentences. Choose names that distinguish items of the same kind.
4. Compare the original and the alternative. Check who acts, what they do, when, under which conditions and whether the action is permitted or required. Choose the alternative if it preserves the meaning and improves the register or makes an implied detail explicit. If the original is more precise, explain why. For example, replacing “relative path” with “file location” loses the fact that the path is interpreted relative to a particular directory.

## Criteria for all languages

### Identify the object, conditions and authority

- **Buttons and names.** When asked to revise the button label itself, propose a name that describes what the button does. For example, if a button labeled `Send` only saves a draft, propose `Save draft`.
- **Pronouns.** In “Export the draft and its comments. Archive it.” check whether the reader should archive the draft or the exported file. If the source identifies the file, write “Archive the exported file.” If the evidence is insufficient, ask in the reply which item to archive.
- **Conditions and permission.** In “With permission, you may edit and save the draft.” both actions are optional and require permission. Rewriting the second action as “Save the draft.” loses that condition and turns an option into a command. Check that the condition still applies to both actions.
- **Review and approval.** If the review record confirms only that feedback was incorporated, report that fact. Before claiming that deployment was approved, confirm what was to be deployed and that approval was granted. Do not infer requests, delegation, approval or contributions from participation in a conversation or from role labels in instructions.

### State what the reader needs to do

Keep the facts and decisions from the earlier document. Describe the action the reader needs to take now. Replacing “Perform a check of the settings” with “Check the settings” preserves the action. For a button label, name the verified action. Omit unsupported claims about speed or security.

Use one name consistently for the same setting or measurement. If each item has a start date and a deadline, listing them in the same order makes the items easier to compare. Remove a repeated conclusion when the second sentence adds no information. If a paragraph makes it hard to tell which person or condition belongs to which action, separate the actions and state who is responsible or when each applies. A long paragraph can stay intact when it describes one procedure in order from input to storage.

Omit commas that the reader does not need to understand the sentence. Give independent instructions their own sentences. Avoid joining them with semicolons, middle dots or em dashes. Preserve meaningful notation in official names, commands, formulas, code, character checks, quotations and accessibility instructions.

## 한국어에서 추가로 확인할 기준과 사례

### 외국어 용어와 이름의 표기 선택

- **뜻을 옮긴 표현과 정착한 외래어.** 분야에서 통용되는 번역어나 외래어를 사용한다. 정착한 외래어가 대상의 형태를 더 분명하게 전달하면 그 표기를 선택한다. 형식 변환을 위해 실행하는 파일은 ‘변환 스크립트’, 스키마 검증 함수를 다른 코드에 제공하는 파일은 ‘스키마 검증 모듈’처럼 용도와 형태를 함께 명시한다. 한국어 개발 문서에서 `operating system`은 ‘운영 체제’, `test code`는 ‘테스트 코드’로 표기한다. ‘테스트 코드’를 ‘시험 코드’나 ‘검사 코드’로 일괄 교체하면 코드의 용도가 불분명해진다. 회원가입 시 이메일 주소 형식을 검사하는 코드와 잘못된 주소로 가입이 거부되는지 확인하는 테스트 코드를 구별한다.
- **음역과 외래어 표기.** 외국 이름의 발음을 한글로 전달할 때는 정착한 한글 표기를 먼저 확인한다. 정착한 표기가 없어 음역할 때는 원어의 발음과 그 언어를 한글로 옮길 때 적용하는 외래어 표기법을 확인한다. 예를 들어 쿠버네티스 한국어 문서에서는 영어 용어 `Pod`를 ‘파드’로 표기한다.
- **원어 병기.** 독자가 원문 자료에서 같은 대상을 찾아야 하면 번역하거나 음역한 이름 옆에 원어를 함께 표기한다. 쿠버네티스 설정 파일에서 `kind: Pod`인 항목을 찾도록 안내할 때는 ‘파드(Pod)’로 표기한다. 이후 같은 대상을 설명하는 본문에서는 ‘파드’로 표기한다.
- **원어 유지.** 명령어, 파일명, 코드 식별자처럼 독자가 그대로 입력해야 하는 이름은 원문의 철자와 대소문자를 유지한다. Python 클래스의 사용법은 “`unittest.TestCase`를 상속한다”로 안내한다.
- **회사와 도구의 이름.** 공식 문서나 화면에서 확인한 표기를 사용한다. ‘열린 인공지능’이 회사를 가리키면 `OpenAI`로 쓴다. ‘반중력’이 Google의 개발 도구를 가리키면 `Google Antigravity` 또는 공식 한국어 표기인 ‘구글 안티그래비티’로 쓴다. ‘검사기’가 특정 도구를 가리키면 `ESLint`처럼 이름을 명시한다. 도구의 용도를 설명할 때는 ‘스키마 검증 스크립트’처럼 검사 대상과 도구의 형태를 명시한다.

### 문장에 생략된 주체와 조건

- **구별이 필요한 역할.** ‘사람’과 ‘인간’이 서로 다른 행동이나 권한을 가진 주체를 통칭하는지 확인한다. 서비스 규칙에서 역할을 확인했다면 “신청자가 신청서를 제출한다. 심사 담당자가 첨부 서류를 검토한다”처럼 역할별 행동을 명시한다. 자동 실행과 직접 확인을 구별하는 데 필요한 “사람이 직접 확인한다”와 같은 표현은 유지한다.
- **주어와 서술어.** “이 안내서가 가입을 승인한다”에서 안내서가 설명하는 내용과 실제 승인 절차를 구별한다. 문서의 역할만 확인됐으면 “이 안내서는 가입 승인 절차를 설명한다”로 작성한다. 승인 주체를 명시할 필요가 있으면 승인 기록에서 담당자를 확인한다.
- **능동문과 피동문.** “검토 후 승인한다”에는 주어가 생략되어 있으므로 이 문구만으로 검토자의 승인 권한을 판단할 수 없다. 기록에서 검토자와 승인자를 식별해 문장에 명시한다. 승인자를 확인할 수 없으면 답변에서 누가 승인할 수 있는지 묻는다. 능동문과 피동문이 모두 가능하면 두 문구를 작성해 비교한다. 자동 저장을 설명할 때는 “편집기가 초안을 자동으로 저장합니다”, 저장 완료 상태를 표시할 때는 “초안이 저장되었습니다”가 적절하다.
- **조건이 적용되는 행동.** “승인되면 게시하고 백업한다”는 두 행동 모두에 승인이 필요하다는 뜻으로 해석될 수 있다. 게시에만 승인이 필요하고 백업은 매일 실행한다면 “승인되면 게시한다. 백업은 매일 실행한다”로 작성한다. 둘 다 승인이 필요하면 “승인 후에만 게시와 백업을 실행한다”로 명시한다.
- **‘부터’와 ‘까지’.** “월요일부터 금요일까지 신청을 접수한다”는 확인된 접수 기간을 전달한다. “접수부터 심사까지 담당한다”는 책임 범위를 명시하는 표현이므로 실제 담당 업무에 심사가 포함되는지 확인한다.

### 이름, 반복과 보고 문구

- **서비스 이용과 책임.** ‘과업’, ‘작업’, ‘업무’가 서비스 이용을 가리키면 사용자가 하는 행동과 그에 따른 서비스 응답을 확인한다. “등본 발급 작업을 수행한다”에서 실제 행동이 발급 신청이면 “주민등록표 등본 발급을 신청한다”로 작성한다. ‘작업 카드’, ‘작업 큐’처럼 관리하는 항목의 이름이나 문서에서 정한 업무 분류와 과업 명칭은 유지한다.
- **비교와 화면 영역.** 비교 기준을 ‘축’이라고 표현하면 비용과 신뢰성처럼 실제 기준을 명시한다. Flexbox의 ‘주축’처럼 방향을 뜻하는 기술 용어는 유지한다. 화면의 ‘본문’은 ‘결제 수단 영역’처럼 확인된 영역의 이름이나 기능을 명시한다. 문서의 본문이나 실제 UI 표기인 ‘본문 바로가기’는 유지한다.
- **기존 규칙과 설정의 적용.** ‘계승’이 가리키는 관계나 변경을 확인한다. 클래스의 상속, 기존 규칙의 유지, 설정값의 복사, 권한의 이전은 각각 실제로 확인한 표현을 사용한다. ‘전통문화 계승’처럼 전달과 지속을 뜻하는 용례는 유지한다.
- **표와 데이터.** 표, 화면, 데이터 구조에서 `행`과 `열`은 이번 결과물에 적용되는 지시가 해당 표현을 명시적으로 허용하거나 요구할 때만 사용한다. 표 좌표, SQL 스키마와 잠금 단위에도 이 기준을 적용한다. 그 외에는 ‘스프레드시트의 B3 셀’, ‘답장 대기 항목’, ‘회원 재가입 요청 레코드’, ‘주문 테이블의 `status` 컬럼’처럼 실제 대상을 명시한다.
- **줄과 칸.** 텍스트의 표시 단위, 코드 위치, 화면 항목 또는 구획을 뜻하는 `줄`과 `칸`은 이번 결과물에 적용되는 지시가 해당 표현을 명시적으로 허용하거나 요구할 때만 사용한다. 코드 위치, 화면의 표시 개수와 공식 명칭에도 이 기준을 적용한다. 그 외에는 `scan.mjs:42`, ‘검수 목록의 상품 항목’, ‘링크 입력란’, ‘B3 셀’, ‘예약 슬롯’처럼 실제 대상을 명시한다. 동사 ‘줄이다’와 ‘사용할 줄 안다’의 의존 명사는 문맥에서 뜻을 구별한다.
- **깊이, 계층과 층.** 확대를 설명하는 “깊이 확대한다”는 “확대 배율을 높인다”로 쓴다. 중첩을 설명할 때는 기준점과 단계 수를, 권한이나 모듈을 설명할 때는 상속 또는 의존 관계의 방향을 명시한다. 같은 목록 항목의 ‘첫 층’과 ‘둘째 층’이 표시 위치를 뜻하면 “위쪽에 이름을, 아래쪽에 계정 핸들을 표시한다”처럼 쓴다. 탐색 깊이, 정의된 아키텍처 계층, ‘건물 2층’처럼 뜻이 명확한 용례는 유지한다.
- **테스트와 검증 기록.** 테스트 이름, 주석, 계획과 변경 설명에서 검증을 ‘회귀’, ‘회귀 방지’, ‘회귀 없음’ 또는 ‘회귀 테스트 추가’로 통칭하지 않는다. 검증 목적에 맞게 재현 조건과 기대 동작 또는 실행 기록에서 확인한 결과를 명시한다. 예를 들어 “기존 단위 테스트 10개가 모두 통과했다”로 쓰고, 확인한 결과를 전체 서비스에 확대해 서술하지 않는다. ‘선형 회귀’ 같은 기술 용어와 정확한 인용은 유지한다.
- **명사 나열과 공식 명칭.** “로그에 error 정보 추가 처리”에서 기록 대상이 소스 코드의 오류 위치라면 “오류가 발생한 파일 이름과 코드의 라인 번호를 로그에 기록한다”로 작성한다. 실제 필드 이름이 `error`라면 그 표기를 유지한다. ‘처리’나 ‘작업’도 공식 분류명이면 화면의 분류명과 일치하도록 공식 표기를 유지한다.
- **동일한 단어의 지칭 대상.** “내역을 확인하고 내역을 기록한다”에서 첫 번째 내역은 결제 내역이고 두 번째는 환불 사유라는 근거가 있으면 “결제 내역을 확인한 뒤 환불 사유를 기록한다”로 작성한다. 반대로 “월 사용량을 계산한다. 월 사용량이 한도를 초과하면 알림을 표시한다”에서는 같은 측정값이므로 두 번째 이름도 유지한다.
- **관찰과 해석.** “보고서를 열람했다”는 열람 여부를 확인하는 질문에 적합한 답변이다. “정확성을 검증했다”고 기록하려면 내용을 실제로 대조한 근거가 있어야 한다. “실패 기록을 확인했다”는 관찰과 “재시도하면 성공할 것이다”라는 예상도 구분해 기록한다.

### 공통 기준을 한국어 문구에 적용한 사례

- **문체와 전문용어.** 예를 들어 “테스트 코드를 짠다”는 “테스트 코드를 작성한다”로 수정한다.
- **행동과 조건.** ‘작업을 처리한다’처럼 여러 행동을 통칭하는 문구와 ‘필요할 때’처럼 판단 기준을 생략한 문구도 검토한다.
- **정확한 용어.** 예를 들어 ‘상대 경로’를 ‘파일 위치’로 교체하면 특정 디렉터리를 기준으로 경로를 해석한다는 뜻이 사라진다.
- **검사할 대상.** 예를 들어 “검사 결과를 본다”를 “검사 결과를 확인한다”로 수정해도 어떤 항목을 확인할지 알 수 없다. 검사에서 누락된 파일을 식별하는 지침이라면 “검사를 요청한 파일 목록과 실제로 검사한 파일 목록을 대조한다”로 작성한다.
- **버튼 이름.** “빠르고 안전하게 공유”에서 확인된 기능이 링크 복사뿐이라면 버튼 이름은 “링크 복사”로 작성한다. 근거가 없는 속도나 보안 설명은 제외한다.
- **검토와 승인.** 검토 기록에서 의견 반영만 확인되면 보고서에도 반영 사실만 명시한다. “배포가 승인됐다”고 기록하려면 배포할 항목과 승인 사실을 먼저 확인한다. 실행 기록에 필터 기본값 변경만 확인되면 “필터 기본값을 `최근 30일`로 변경했다”로 기록한다.
- **사실과 효과.** 검색 화면 개편 후 문의 건수가 감소했다는 기록으로는 두 사건의 순서만 확인할 수 있다. 개편이 문의 감소에 기여했는지 판단하려면 그 효과를 확인할 근거가 필요하다. 효과가 없었다는 판단에도 근거가 필요하다.
- **확인이 필요한 절차.** 예를 들어 “신청서를 검토한 뒤 처리한다”에서 후속 절차를 확인할 수 없다면 “검토 후 신청을 승인합니까, 신청자에게 수정 사항을 안내합니까?”라고 질문한다.

## Check the text

Apply the criteria above to all the text in scope, whatever its language. If it includes Korean, also run the Korean scan script. The script reports the locations of registered expressions and paragraphs whose sentence count meets or exceeds its threshold. Review sentences even when the script reports no warning. Look for missing conditions the reader needs to make a decision, and check whether the same term refers to different things in neighboring sentences.

### Run the Korean scanner

From the `terms` skill directory, run `node scripts/scan.mjs` with the input mode that matches the review.

- `--changed <repo>` scans changed and untracked files in the specified repository.
- `--file <path>` scans a named file. Repeat `--file` for each additional file.
- `--stdin --source-name <name>` reads one text from standard input. Use this for a filename itself, a passage from chat or a commit message.

In the JSON output, check `sources` for the intended inputs and `checks` for both the expression and paragraph checks. Consult `catalog` for what each check covers. Compare each location in `warnings` and the corresponding entry in `rules` with the source text. For a long paragraph, review the whole paragraph to see whether the responsibilities and conditions for each action are clear.

A `summary.total` of zero means that the check found no candidates. If `summary.omitted` is positive, some warnings were left out of the output. Rerun that scan one file at a time or, for a long text, one paragraph at a time. Report the omitted count for each run. If the scanner cannot run or its JSON is incomplete, mark the Korean review as incomplete and explain which checks remain and why.

## Share review findings and apply requested edits

**When asked to draft or edit,** apply the revisions you selected after confirming the intended meaning. Report which expressions changed and why.

**For a review-only request,** identify each passage that needs revision and give ready-to-use wording in the reply. Explain what the revision makes more precise or how it improves the register. Leave files unchanged.

If a revision depends on a fact you cannot confirm, such as who is responsible or whether approval was granted, ask for that fact. Leave the affected passage as written and continue with the rest of the text in scope.

Before saving or sharing, compare the revised wording with the original in every language and run the project’s formatting checks. If Korean text changed, rerun the Korean scanner. For each warning, compare the flagged text with the surrounding sentences to decide whether to revise or retain it. Identify any passages you could not review and any checks you could not complete. Explain why.

Check the body, HTML comments and placeholders for exposed personal paths, private addresses, identifiers or credentials. Keep sensitive source text out of the reply. If readers have access to an example file, replace a personal path with the relative path to that file and verify it from the documented location. Keep any personal path essential to reproduction only in access-restricted records excluded from version control.
