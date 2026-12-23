# 한국어 표현 검사와 도구 비교

현재 검사기는 [요구사항](../requirements.md)과 [프롬프트 기록](prompt-history.md)에서 감지한 표현 134건을 모두 출력했다. 두 파일을 함께 검사했을 때 출력은 입력의 약 5.1배였다. **출력 분량이 크다는 사실은 확인했지만 이전 교정에서 표현을 누락한 원인이 출력 분량이었는지는 확인하지 못했다.** 검사 규칙에 없는 표현, 출력에서 생략된 경고, 검토하지 않은 경고를 구분해야 한다.

2026년 12월 23일 커밋 `bbdd7e1`의 한국어 스킬과 당시 편집 중인 요구사항을 기준으로 조사했다. 논문과 실제 문서 작성 사례는 [AI 글쓰기에서 반복된 수정 요청과 개선 방법](writing-research.md)에 정리했다.

## 기존 스킬이 지원하는 범위

[기존 문서 재배치 지침](../../../../skills/ko/arrange/SKILL.md)은 문서의 종류, 목적, 독자와 필수 항목을 확인하고 조건과 예외의 관계를 보존하며 문구를 재배치한다. 일반적으로 기존 표현을 교정하거나 삭제하지 않는다. 필수 정보가 없으면 공란을 표시하고 누락을 안내한다. 초안 없이 요청과 관련 자료로 문서를 작성하려는 경우에는 이 절차만으로 충분하지 않다.

[표현 검토 지침](../../../../skills/ko/terms/SKILL.md)은 프로젝트의 공식 명칭과 문맥을 확인하고 검토 요청과 수정 요청을 구분한다. 이미 검사 결과의 생략 건수 확인, 문단별 재검사와 교정 후 대조를 요구한다. 지침의 존재만으로 과거 실행에서 각 절차를 수행했는지는 확인할 수 없다. 조사 당시 두 지침과 한국어 검사 스크립트는 설치본과 저장소의 한국어판이 동일했다.

[검토 후에도 남은 표현](prompt-history.md#검토-후에도-남은-표현) 중 11월 27일 사례에서는 당시 목록에 없던 동사가 커밋 `6afe3df`에서 [검사 규칙](../../../../skills/ko/terms/scripts/korean-expressions.mjs#L941)에 추가됐다. 8월 13일 사례는 경고를 발견하는 것과 실제로 수정할 권한을 구분해야 하는 경우였다.

## 검사 결과와 출력 분량

Node.js 22.18.0에서 [scan.mjs](../../../../skills/ko/terms/scripts/scan.mjs)에 저장소 기준 상대 파일명을 `--file`로 지정했다. 출력 크기는 마지막 개행을 포함한 UTF-8 바이트 수다. 파일 식별자의 길이나 문서 내용이 달라지면 수치도 달라진다.

- 요구사항은 입력 8,164바이트, 출력 92,637바이트, 표현 경고 87건이었다.
- 프롬프트 기록은 입력 15,629바이트, 출력 45,855바이트, 표현 경고 47건이었다.
- 동시 검사는 입력 23,793바이트, 출력 121,741바이트, 표현 경고 134건이었다.

세 실행 모두 문단 경고와 생략 건수는 0건이며 종료 코드는 0이었다. 인용한 교정 대상과 금지 표현 목록 자체도 검사 대상이므로 경고 건수는 실제 오류 건수와 다르다.

동시 검사에서 표현 규칙 111개의 목록(`catalog`)은 8,034바이트, 감지된 규칙 설명과 예시(`rules`)는 45,121바이트, 위치와 인접 문구를 포함한 경고(`warnings`)는 68,015바이트였다. 경고가 없는 짧은 입력의 출력도 8,330바이트였다. 바이트 수는 모델의 토큰 사용량을 나타내지 않는다.

## 검사 실패, 출력 생략과 탐지 한계

[입력 제한](../../../../skills/ko/terms/scripts/scan.mjs#L69)은 최대 512개, 개별 2MiB, 합계 32MiB다. 2,097,153바이트를 표준 입력으로 전달했을 때 `input:source-too-large`와 종료 코드 2를 반환했다. 일부만 검사하고 성공으로 처리하지 않았다.

[표현 검사](../../../../skills/ko/terms/scripts/korean-expressions.mjs#L1665)와 [문단 검사](../../../../skills/ko/terms/scripts/long-paragraphs.mjs#L69)는 각각 처음 20,000건의 위치를 보관하고 이후에도 건수를 집계한다. [검사별 출력 제한](../../../../skills/ko/terms/scripts/scan.mjs#L273)은 32MiB다.

- 표현 후보 20,001건을 입력하자 20,000건을 표시하고 1건을 생략했다. 마지막 후보의 규칙은 규칙 설명에 포함됐다.
- 900자 입력 식별자와 표현 후보 20,040건을 사용한 경우에는 14,307건을 표시하고 5,733건을 생략했다. 종료 코드는 0이었다. 일반 문서에서 발생한 수치와 구분해야 한다.

검토가 끝났는지 판단하려면 `sources`에서 검사한 파일을, `checks`에서 검사 종류를 확인하고 각 `summary`의 전체 건수, 표시 건수와 생략 건수를 대조해야 한다. 생략이 있다면 파일별 또는 문단별로 다시 검사한다.

[표현 규칙](../../../../skills/ko/terms/scripts/korean-expressions.mjs#L1602)은 "검토 후 승인한다"에서 승인 주체가 생략된 사실을 탐지하지 못했다. 반면 U+00B7은 코드와 일반 산문 양쪽에서 경고했다. [문단 검사](../../../../skills/ko/terms/scripts/long-paragraphs.mjs#L156)는 같은 일곱 문장이 일반 문단이면 경고했지만 목록에서는 경고하지 않았다. 세로 막대 기호가 있는 일반 문장도 문단 검사에서 제외될 수 있었다.

[입력 옵션](../../../../skills/ko/terms/scripts/scan.mjs#L143)에 프로젝트 규칙 파일을 지정하는 기능은 없다. `GLOSSARY.md`를 검사 대상으로 지정해도 그 안의 표현은 검사 규칙으로 등록되지 않는다. 프로젝트 지침을 에이전트가 참조하는 방식과 검사기가 자동으로 적용하는 방식은 구분해야 한다.

## 오픈소스 도구의 실제 적용 범위

[저장소 설정](../../../../package.json)에서는 Node.js, pnpm과 ESLint를 사용한다. 조사 당시 Vale, markdownlint와 pre-commit 설정이나 프로젝트 전용 용어집은 확인되지 않았다. [저장소 지침](../../../../AGENTS.md)에 따라 배포하는 스킬은 외부 패키지 없이 사용할 수 있어야 한다.

- **표현과 용어 검사.** [Vale](https://github.com/vale-cli/vale/releases/tag/v3.33.1)는 프로젝트별 문체 규칙을 적용한다. [Mastra 사례](https://vale.sh/blog/case-study-mastra)에서는 API 설명까지 잘못 탐지한 규칙을 비활성화하거나 수정했다. 15개 규칙을 재작성했고 반복과 서술 방식에 관한 주관적인 판단은 권고로 처리했다. 영문 규칙의 한국어 활용형 탐지 성능은 확인되지 않았다.
- **문서 구조 검사.** [markdownlint](https://github.com/DavidAnson/markdownlint/tree/v0.42.2)는 Markdown 형식을 검사한다. [GitHub Docs](https://docs.github.com/en/contributing/collaborating-on-github-docs/using-the-content-linter)는 기본 규칙에 자체 Markdown 및 Liquid 규칙을 추가하고 오류 수준의 위반이 있을 때 커밋 또는 CI를 중단한다. [GitLab](https://docs.gitlab.com/development/documentation/testing/)은 문장 검사와 구조 검사를 병행하고 [Vale의 심각도](https://docs.gitlab.com/development/documentation/testing/vale/#result-types)에 따라 CI 실패 여부를 구분한다.
- **사용자 정의 검사.** [textlint](https://textlint.org/docs/getting-started/)는 JavaScript 환경에서 규칙을 선택하거나 추가하는 대안이다. 기존 검사기가 감지하는 한국어 활용형을 동일하게 탐지할 수 있는지는 비교하지 않았다.
- **검사 실행 관리.** [pre-commit](https://pre-commit.com/)은 여러 검사 프로그램을 Git 훅으로 실행한다. [Apache Airflow](https://github.com/apache/airflow/blob/main/.pre-commit-config.yaml#L1697-L1710)는 이 설정 형식과 별도의 실행 도구인 `prek`을 사용한다. [로컬](https://github.com/apache/airflow/blob/main/contributing-docs/08_static_code_checks.rst#L19-L44)과 [CI](https://github.com/apache/airflow/blob/main/.github/workflows/basic-tests.yml#L364-L407)에서 변경 파일을 검사한다. 해당 검사가 병합 필수 조건인지는 확인하지 못했다.

조사일 기준 [Vale](https://github.com/vale-cli/vale), [markdownlint](https://github.com/DavidAnson/markdownlint), [textlint](https://github.com/textlint/textlint), [pre-commit](https://github.com/pre-commit/pre-commit)의 최신 릴리스 또는 태그는 각각 v3.33.1, v0.42.2, v16.2.0, v4.7.0이었다. 네 저장소 모두 최근 변경 이력이 있었으며 GitHub 별 개수는 각각 약 6,600개, 6,500개, 3,200개, 15,700개였다. 실제 사용 규모와 장기 유지보수를 보장하는 수치는 아니다.

## 설계 대안과 미확인 사항

[요구사항의 파일 구조](../requirements.md#파일-구조)는 예시다. [Agent Skills의 참고 자료 로딩 방식](https://agentskills.io/home)을 고려하면 항상 필요한 판단과 보존 조건은 `SKILL.md`에 유지하고, 구성과 파일명은 `references/composition.md`, 표현과 용어집은 `references/wording.md`, 자동 검사는 `references/tools.md`에서 다루는 방안을 비교할 수 있다. 파일 구성을 확정하거나 다른 스킬을 호출하도록 요구한 결정은 없다.

기존 검사기를 유지한다면 기본 출력에는 발견 위치, 규칙 식별자와 건수를 제공하고 상세 설명을 필요할 때 조회하는 방안이 있다. 이 경우에도 전체 경고를 확인할 수 있어야 한다. 프로젝트별 표현을 공통 규칙으로 확대하기 전에는 다른 프로젝트에서 동일한 문구를 정확한 기술 용어로 사용하는 사례가 있는지 확인해야 한다.

도구 교체 여부는 같은 한국어 자료에서 활용형 누락, 허용한 전문용어 및 인용문 오탐, 경고 생략과 검토 비용을 비교한 뒤 판단할 수 있다. [글쓰기 효과 비교안](writing-research.md#효과를-비교할-방법)에는 교정 전후의 정보 보존 여부도 포함된다. 도구 설치, 스크립트 수정과 대안별 성능 비교는 수행하지 않았다.
