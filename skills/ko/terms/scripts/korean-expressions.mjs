/**
 * @typedef {{
 *   id: string,
 *   kind: "literal",
 *   expressions: ReadonlyArray<string>,
 *   message: string,
 *   queries: ReadonlyArray<string>,
 *   negatives: ReadonlyArray<string>,
 *   positives: ReadonlyArray<string>
 * }} ExpressionRule
 */

/** @typedef {{lemma: string, pos: "adjective" | "verb", aux?: "active" | "passive" | "state", conjugation?: "reu", bare?: false}} Term */

/**
 * @typedef {ExpressionRule & {
 *   mode: "literal" | "lemma" | "phrase" | "noun" | "word" | "particle" | "hangul-start" | "table-position",
 *   numbered?: boolean,
 *   terms?: ReadonlyArray<Term>,
 *   prefix?: string
 * }} InternalRule
 */

/** @typedef {{id: string, text: string}} Source */

/**
 * @typedef {{
 *   ruleId: string,
 *   expression: string,
 *   sourceId: string,
 *   line: number,
 *   startUtf16: number,
 *   endUtf16: number,
 *   quote: string
 * }} ExpressionWarning
 */

/** @typedef {{rule: number, order: number, surface: string, expression: string, mode: InternalRule["mode"], numbered?: boolean}} ExpressionDescriptor */

/**
 * @typedef {{
 *   rule: number,
 *   order: number,
 *   expression: string,
 *   start: number,
 *   end: number
 * }} ExpressionMatch
 */

/**
 * @typedef {{
 *   nfdText: string,
 *   originalStarts: ReadonlyArray<number>,
 *   nfdStarts: ReadonlyArray<number>
 * }} NfdMapping
 */

/** @typedef {{rule: number, order: number, expression: string, length: number, prefix: string, bounded: boolean}} TermDescriptor */

/** @typedef {{order: number, surface: string, expression: string}} LabelDescriptor */

/** @type {number} */
const MAX_WARNINGS = 20_000;
/** @type {number} */
const MAX_QUOTE_UTF16 = 480;
/** @type {Term} */
const reduceTerm = { lemma: "줄이다", pos: "verb" };

/** @type {ReadonlyArray<Omit<InternalRule, "kind" | "mode"> & {mode?: InternalRule["mode"]}>} */
const ruleDefinitions = [
  {
    id: "ko.middle-dot",
    expressions: ["·"],
    message: "일반 산문의 가운뎃점인지 정확한 문자를 보존해야 하는 용례인지 확인합니다.",
    queries: [
      "쉼표, 조사 또는 문장 분리로 같은 뜻을 더 쉽게 전달할 수 있습니까?",
      "인용문, 승인된 이름, 코드 또는 문자 처리 사례라서 이 문자가 필요합니까?",
    ],
    negatives: ["설계·구현 결과를 기록합니다."],
    positives: ["문자 U+00B7은 `·`이다."],
  },
  {
    id: "ko.about",
    expressions: ["에 대해서"],
    message: "조사를 줄이거나 문장 구조를 바꿔 대상을 직접 설명할 수 있는지 확인합니다.",
    queries: ["이 표현을 빼도 뜻이 같습니까?", "무엇을 설명하거나 검사하는지 바로 알 수 있습니까?"],
    negatives: ["검사 결과에 대해서 설명합니다."],
    positives: ["검사 결과를 설명합니다."],
  },
  {
    id: "ko.by-passive",
    expressions: ["에 의해서"],
    message: "피동문이 실제 행동 주체와 책임을 감추는지 확인합니다.",
    queries: ["누가 행동하는지 문장에 나옵니까?", "피동 표현이 필요한 이유가 있습니까?"],
    negatives: ["변경은 검토에 의해서 승인됩니다."],
    positives: ["검수자가 변경 내용을 확인하고 승인 책임자가 배포를 승인합니다."],
  },
  {
    id: "ko.in-context",
    expressions: ["에 있어서"],
    message: "장소나 조건을 뜻하지 않는 번역체인지 확인합니다.",
    queries: ["이 표현을 조사 하나로 바꿀 수 있습니까?", "적용되는 조건이 문장에 직접 나옵니까?"],
    negatives: ["파일 검사에 있어서 속도가 중요합니다."],
    positives: ["파일 검사에서는 속도가 중요합니다."],
  },
  {
    id: "ko.with-relationship",
    expressions: ["와의"],
    message: "명사 사이의 관계를 조사나 동사로 직접 나타낼 수 있는지 확인합니다.",
    queries: ["두 대상이 어떤 행동으로 연결되는지 알 수 있습니까?", "명사 나열을 동사로 바꿀 수 있습니까?"],
    negatives: ["검수자와의 합의를 기록합니다."],
    positives: ["검수자와 합의한 내용을 기록합니다."],
  },
  {
    id: "ko.must-double-negative",
    expressions: ["하지 않으면 안 된다"],
    message: "이중 부정을 의무를 직접 나타내는 문장으로 바꿀 수 있는지 확인합니다.",
    queries: ["`해야 한다`로 바꿔도 뜻이 같습니까?", "의무의 주체가 문장에 나옵니까?"],
    negatives: ["검수자는 결과를 확인하지 않으면 안 된다."],
    positives: ["검수자는 결과를 확인해야 한다."],
  },
  {
    id: "ko.hold-meeting",
    mode: "phrase",
    prefix: "회의를 ",
    terms: [{ lemma: "가지다", pos: "verb" }],
    expressions: ["회의를 가지다"],
    message: "영어식 명사와 동사 결합을 실제 회의 행동으로 바꿀 수 있는지 확인합니다.",
    queries: ["회의를 열거나 회의한다는 뜻입니까?", "회의의 주체와 목적이 드러납니까?"],
    negatives: ["담당자들이 검토 회의를 가집니다."],
    positives: ["담당자들이 검토 회의를 엽니다."],
  },
  {
    id: "ko.user-facing",
    expressions: ["사용자-facing"],
    message: "영어 보통명사가 가리키는 표시 내용을 한국어로 설명할 수 있는지 확인합니다.",
    queries: ["제품명이나 API 이름처럼 원문을 유지해야 합니까?", "사용자에게 표시되는 내용을 명시할 수 있습니까?"],
    negatives: ["사용자-facing 오류 문구를 수정합니다."],
    positives: ["사용자에게 표시할 오류 문구를 수정합니다."],
  },
  {
    id: "ko.scope",
    expressions: ["범위"],
    message: "무엇이 포함되고 제외되는지 확인할 수 있는 범위인지 판정합니다.",
    queries: ["적용 대상과 제외 대상이 드러납니까?", "가까운 문장에서 하나의 대상을 가리킵니까?"],
    negatives: ["검토 범위를 적절하게 맞춥니다."],
    positives: ["검사 범위는 변경된 Markdown 파일이며 이미지 파일은 제외합니다."],
  },
  {
    id: "ko.small",
    expressions: ["작은"],
    message: "실제 크기인지 다른 수량이나 영향의 정도를 대신하는지 확인합니다.",
    queries: [
      "측정할 수 있는 실제 크기를 뜻합니까?",
      "파일 수, 변경량 또는 영향을 나타내는 수치를 제시할 수 있습니까?",
    ],
    negatives: ["작은 변경을 먼저 처리합니다."],
    positives: ["이 부품은 가로 5 mm인 작은 부품입니다."],
  },
  {
    id: "ko.boundary",
    expressions: ["경계"],
    message: "안과 밖 또는 책임이 바뀌는 실제 기준이 있는지 확인합니다.",
    queries: ["무엇과 무엇을 나누는지 알 수 있습니까?", "수학, 보안 또는 시스템 분야의 정확한 용어입니까?"],
    negatives: ["조사와 구현의 경계를 정리합니다."],
    positives: ["두 시스템의 보안 경계에서 요청을 다시 인증합니다."],
  },
  {
    id: "ko.contract",
    expressions: ["계약"],
    message: "법률 계약 또는 명시된 인터페이스 규칙을 가리키는지 확인합니다.",
    queries: ["당사자나 모듈이 따라야 할 조건이 정의돼 있습니까?", "단순한 약속이나 관계를 대신하는 표현입니까?"],
    negatives: ["두 문서의 계약을 맞춥니다."],
    positives: ["근로계약의 유효성은 계약 체결 당시의 법률에 따라 판단합니다."],
  },
  {
    id: "ko.rubric",
    expressions: ["루브릭"],
    message: "평가 항목과 판정 기준이 실제로 정의된 채점 도구인지 확인합니다.",
    queries: ["평가 항목과 단계별 기준이 나옵니까?", "단순한 확인 목록을 대신하는 표현입니까?"],
    negatives: ["문서 품질 루브릭을 확인합니다."],
    positives: ["채점 루브릭은 답안의 정확성, 근거와 설명을 각각 평가합니다."],
  },
  {
    id: "ko.validity",
    expressions: ["유효성"],
    message: "무엇이 어떤 조건에서 유효한지 판정 대상을 확인합니다.",
    queries: ["유효 여부를 결정하는 규칙이 있습니까?", "정확성이나 존재 여부를 뭉뚱그린 표현입니까?"],
    negatives: ["설정의 유효성을 보장합니다."],
    positives: ["서명 유효성은 등록된 공개 키로 검증합니다."],
  },
  {
    id: "ko.consistency",
    expressions: ["정합성"],
    message: "서로 일치해야 하는 값과 비교 방법이 드러나는지 확인합니다.",
    queries: ["어떤 값끼리 비교합니까?", "일치 조건과 불일치 처리 방법이 있습니까?"],
    negatives: ["데이터 정합성을 강화합니다."],
    positives: ["두 테이블의 주문 식별자를 비교해 데이터 정합성을 확인합니다."],
  },
  {
    id: "ko.visibility",
    expressions: ["가시성"],
    message: "분야에서 정한 표시 상태 또는 관찰 가능성을 가리키는지 확인합니다.",
    queries: ["누가 무엇을 볼 수 있는지 알 수 있습니까?", "제품 설정이나 전문 분야의 정확한 명칭입니까?"],
    negatives: ["진행 상황의 가시성을 높입니다."],
    positives: ["사이트 가시성을 공개로 바꾸면 인터넷 사용자가 페이지를 볼 수 있습니다."],
  },
  {
    id: "ko.path",
    expressions: ["경로"],
    message: "파일 위치, 네트워크 구간 또는 그래프 탐색 순서를 가리키는지, 더 정확한 대상 이름으로 바꿀 수 있는지 확인합니다.",
    queries: [
      "위치나 이동 구간을 식별할 수 있습니까?",
      "URL, 파일 위치, import 관계 또는 실행 순서 중 무엇을 가리킵니까?",
      "방법이나 절차를 대신하는 표현입니까?",
    ],
    negatives: [
      "시험 환경 접근 경로를 정리합니다.",
      "릴리스 전달 경로는 `https://packages.example.invalid/app`입니다.",
    ],
    positives: ["설정 파일 경로는 `config/app.yml`입니다."],
  },
  {
    id: "ko.flow",
    expressions: ["흐름"],
    message: "이동하는 대상을 뜻하는지 작업 단계, 실행 순서 또는 상태 변화를 대신하는지 확인합니다.",
    queries: [
      "물처럼 실제로 이동하는 대상이 문장에 있습니까?",
      "작업 단계, 실행 순서 또는 상태 변화를 직접 설명할 수 있습니까?",
    ],
    negatives: ["업무 흐름을 개선합니다."],
    positives: ["하천의 물 흐름을 유량계로 측정합니다."],
  },
  {
    id: "ko.public",
    expressions: ["공개"],
    message: "누가 무엇을 읽거나 사용할 수 있는 상태인지 확인합니다.",
    queries: ["인증과 권한 조건이 드러납니까?", "공개 키나 정보공개처럼 확립된 개념입니까?"],
    negatives: ["외부 자료는 공개 저장소에서 확인합니다."],
    positives: ["공개 키는 서명을 검증하는 데 사용합니다."],
  },
  {
    id: "ko.product",
    expressions: ["제품"],
    message: "판매하거나 제공하는 구체적인 제품을 뜻하는지 확인합니다.",
    queries: ["어떤 서비스나 물품을 가리키는지 알 수 있습니까?", "기능, 저장소 또는 문서를 뭉뚱그린 표현입니까?"],
    negatives: ["문서 제품의 품질을 개선합니다."],
    positives: ["이 제품은 설치형 장비와 함께 판매됩니다."],
  },
  {
    id: "ko.saturation",
    expressions: ["포화"],
    message: "측정 대상과 더 증가하지 않는 판정 조건이 정의돼 있는지 확인합니다.",
    queries: ["물리 또는 기술 상태의 측정 기준이 있습니까?", "연구라면 새 범주가 나오지 않는 판단 방법과 중단 기준이 있습니까?"],
    negatives: ["조사 결과가 포화될 때까지 사례를 모읍니다."],
    positives: ["센서 출력이 상한에 도달해 입력을 늘려도 값이 증가하지 않으면 포화로 판정합니다."],
  },
  {
    id: "ko.ownership",
    expressions: ["소유"],
    message: "재산권 또는 승인된 책임 관계가 실제로 있는지 확인합니다.",
    queries: ["누가 무엇에 대한 권리나 책임을 가집니까?", "기록, 운영 또는 답변 같은 행동을 대신합니까?"],
    negatives: ["이 절은 설치 지침을 소유합니다."],
    positives: ["저작권자는 소스 코드의 저작권을 소유합니다."],
  },
  {
    id: "ko.falsification",
    expressions: ["반증"],
    message: "검증할 가설과 그 가설을 기각할 조건이 명시돼 있는지 확인합니다.",
    queries: ["기각할 가설이 문장에 나옵니까?", "실행 가능성 확인이나 실패 조건 점검을 대신합니까?"],
    negatives: ["구현 가능성을 반증합니다."],
    positives: ["관측값이 예측 구간을 벗어나면 이 가설의 반증 근거로 사용합니다."],
  },
  {
    id: "ko.narrow-state",
    mode: "lemma",
    terms: [{ lemma: "좁다", pos: "adjective", aux: "state" }],
    expressions: ["좁", "좁아", "좁았"],
    message: "실제 폭, 수량 또는 선택할 수 있는 대상이 제한된 상태인지 확인하고 더 정확한 표현을 먼저 찾습니다.",
    queries: [
      "무엇이 어떤 기준과 비교해 제한된 상태입니까?",
      "실제 폭, 대상 수 또는 선택 조건을 직접 설명할 수 있습니까?",
    ],
    negatives: ["변경 범위가 좁습니다."],
    positives: ["변경 파일은 결제 모듈의 두 파일로 제한됩니다."],
  },
  {
    id: "ko.narrow",
    mode: "lemma",
    terms: [{ lemma: "좁히다", pos: "verb" }],
    expressions: ["좁히", "좁혀"],
    message: "줄어드는 대상과 이전 및 이후 기준이 드러나는지 확인합니다.",
    queries: ["무엇을 얼마나 줄이는지 알 수 있습니까?", "검색, 선택 또는 물리적 폭을 실제로 줄입니까?"],
    negatives: ["모듈의 경계를 좁혀 안정성을 높입니다."],
    positives: ["검색 범위를 최근 변경 파일로 좁혀 검사 시간을 줄입니다."],
  },
  {
    id: "ko.close",
    mode: "lemma",
    terms: [
      { lemma: "닫다", pos: "verb" },
      { lemma: "닫히다", pos: "verb" },
    ],
    expressions: ["닫"],
    message: "문짝이나 창처럼 여닫는 대상을 닫는 뜻인지 상태나 절차를 끝낸다는 번역인지 확인합니다.",
    queries: ["여닫을 수 있는 물건이나 화면 요소가 문장에 있습니까?", "완료 처리, 마감 또는 종료 같은 실제 행위를 대신합니까?"],
    negatives: ["작업을 닫힘으로 처리합니다."],
    positives: ["더 이상 사용하지 않는 탭을 닫습니다."],
  },
  {
    id: "ko.fix-in-place",
    mode: "lemma",
    terms: [
      { lemma: "박다", pos: "verb", aux: "active" },
      { lemma: "박히다", pos: "verb", aux: "passive" },
    ],
    expressions: ["박다", "박아", "박은", "박힌", "박혀", "박", "박았", "박히", "박혔"],
    message: "대상을 넣거나 고정한 행동인지, 대상이 한곳에 남아 굳어진 상태인지 확인하고 각 상황을 더 정확히 설명하는 표현을 먼저 찾습니다.",
    queries: [
      "누가 무엇을 어디에 넣거나 고정했습니까?",
      "무엇이 어디에 남아 있거나 굳어진 상태입니까?",
      "비유라면 설정하거나 기록한 내용 또는 바꾸기 어려운 이유를 직접 설명할 수 있습니까?",
    ],
    negatives: ["지원 버전을 코드에 박아 둡니다.", "규칙이 코드에 박혀 있습니다."],
    positives: ["벽에 못을 박아 안내판을 고정합니다."],
  },
  {
    id: "ko.support",
    expressions: ["지원"],
    message: "허용하는 입력, 제공하는 기능 또는 책임 범위가 구체적인지 확인합니다.",
    queries: ["무엇을 사용할 수 있게 합니까?", "지원하지 않는 조건도 예측할 수 있습니까?"],
    negatives: ["여러 형식을 안정적으로 지원합니다."],
    positives: ["이 변환 스크립트는 JSON과 CSV 입력을 지원합니다."],
  },
  {
    id: "ko.guarantee",
    expressions: ["보장"],
    message: "보장 주체, 조건과 결과가 명시돼 있는지 확인합니다.",
    queries: ["누가 어떤 조건에서 무엇을 책임집니까?", "실제로 수행하는 검사나 방지 절차를 가리킵니까?"],
    negatives: ["이 규칙은 결과의 정확성을 보장합니다."],
    positives: ["보험 약관은 정해진 조건에서 입원비 지급을 보장합니다."],
  },
  {
    id: "ko.response",
    expressions: ["대응"],
    message: "어떤 사건에 누가 어떤 행동을 하는지 확인합니다.",
    queries: ["발생 조건과 후속 행동이 드러납니까?", "오류를 무시하거나 포괄적으로 처리한다는 뜻입니까?"],
    negatives: ["예외 상황에 유연하게 대응합니다."],
    positives: ["재난 대응 절차는 경보가 울리면 작업자가 전원을 차단하도록 정합니다."],
  },
  {
    id: "ko.resolution",
    mode: "noun",
    terms: [
      { lemma: "해소하다", pos: "verb" },
      { lemma: "해소되다", pos: "verb" },
    ],
    expressions: ["해소"],
    message: "무엇을 수정하거나 추가했는지 확인합니다. 상태가 사라졌다고 기록할 때는 확인한 결과를 명시합니다.",
    queries: [
      "어떤 조건에서 발생하던 오류를 수정했습니까? 수정 후 어떤 결과를 확인했습니까?",
      "새 기능을 설명한다면 사용자가 할 수 있게 된 행동이나 새로 충족한 요구조건은 무엇입니까?",
      "문제가 사라진 사실을 확인했습니까? 발생 횟수나 영향만 감소했다면 그 변화를 명시할 수 있습니까?",
      "Git 병합 충돌처럼 없어졌음을 확인한 상태를 정확히 가리킵니까?",
    ],
    negatives: ["검색 오류를 해소했다.", "입력 과정의 불편을 해소했다.", "신규 요구사항을 해소했다."],
    positives: [
      "공백만 포함한 검색 요청에 HTTP 409를 반환하도록 수정했다.",
      "입력란에 전체 내용을 삭제하는 버튼을 추가했다.",
      "충돌한 파일 두 개를 수정해 Git 병합 충돌이 조치됨을 확인했다.",
    ],
  },
  {
    id: "ko.cover-topic",
    mode: "lemma",
    terms: [{ lemma: "다루다", pos: "verb" }],
    expressions: ["다루다"],
    message: "무엇을 설명하거나 처리하는지 구체적으로 밝힐 수 있는지 확인합니다.",
    queries: ["무엇을 설명하거나 처리합니까?", "따로 명시해야 할 절차가 여러 가지입니까?"],
    negatives: ["이 절은 다양한 오류를 다룹니다."],
    positives: ["이 절에서는 RFC 8259의 숫자 문법을 다룹니다."],
  },
  {
    id: "ko.exposure",
    expressions: ["노출"],
    message: "무엇이 누구에게 보이거나 드러나는지 확인합니다.",
    queries: ["대상과 관찰자가 명시돼 있습니까?", "API 제공이나 화면 표시를 대신하는 표현입니까?"],
    negatives: ["내부 기능을 외부에 노출합니다."],
    positives: ["로그에 비밀번호가 기록되면 개인정보 노출 사고로 처리합니다."],
  },
  {
    id: "ko.capture",
    expressions: ["포착"],
    message: "카메라나 센서가 순간을 기록하는 뜻인지 추상적인 발견을 대신하는지 확인합니다.",
    queries: ["무엇이 어떤 순간을 기록합니까?", "찾거나 확인한다는 행동을 대신합니까?"],
    negatives: ["문서의 문제를 포착합니다."],
    positives: ["카메라는 움직임을 감지한 순간의 영상을 포착합니다."],
  },
  {
    id: "ko.alignment",
    expressions: ["정렬"],
    message: "순서 또는 화면 배치를 정하는 기준이 드러나는지 확인합니다.",
    queries: ["어떤 값을 어떤 기준으로 배열합니까?", "의견이나 목표를 맞춘다는 뜻을 대신합니까?"],
    negatives: ["팀의 목표를 정렬합니다."],
    positives: ["목록을 작성일의 내림차순으로 정렬합니다."],
  },
  {
    id: "ko.surface",
    expressions: ["표면화"],
    message: "숨겨져 있던 대상이 실제로 드러나는 사건인지 확인합니다.",
    queries: ["무엇이 어디에서 드러납니까?", "표시하거나 보고한다는 뜻입니까?"],
    negatives: ["검사 결과에서 문제를 표면화합니다."],
    positives: ["잠재된 갈등이 공개 토론에서 표면화됐습니다."],
  },
  {
    id: "ko.core",
    expressions: ["핵심"],
    message: "중요하다는 평가를 뒷받침하는 기준이 있는지 확인합니다.",
    queries: ["무엇보다 중요한지 기준이 있습니까?", "이 표현을 지워도 사실과 행동이 같습니까?"],
    negatives: ["핵심 기능을 개선합니다."],
    positives: ["로그인과 결제는 출시 전에 반드시 통과해야 하는 핵심 기능으로 지정됐습니다."],
  },
  {
    id: "ko.effective",
    expressions: ["효과적"],
    message: "목표와 측정 결과가 효과 판단을 뒷받침하는지 확인합니다.",
    queries: ["어떤 목표에 효과가 있습니까?", "비교 결과나 관찰 근거가 있습니까?"],
    negatives: ["효과적인 검토 절차를 사용합니다."],
    positives: ["캐시 적용 뒤 응답 시간이 절반으로 줄어 이 방법이 효과적이었습니다."],
  },
  {
    id: "ko.smooth",
    expressions: ["원활"],
    message: "중단 없이 진행된다는 조건과 관찰 결과가 있는지 확인합니다.",
    queries: ["어떤 절차를 중단 없이 마쳐야 합니까?", "오류, 지연 또는 재시도 조건이 명시돼 있습니까?"],
    negatives: ["원활한 사용자 경험을 제공합니다."],
    positives: ["차량이 원활하게 합류하도록 진입 신호 시간을 조정합니다."],
  },
  {
    id: "ko.strong",
    expressions: ["강력"],
    message: "강도를 판단하는 측정값이나 비교 기준이 있는지 확인합니다.",
    queries: ["무엇보다 강한지 알 수 있습니까?", "기능이 많다는 뜻을 대신합니까?"],
    negatives: ["강력한 검사 기능을 제공합니다."],
    positives: ["시험에서 기존 자석보다 두 배 큰 힘을 낸 강력한 자석입니다."],
  },
  {
    id: "ko.robust",
    expressions: ["견고"],
    message: "고장이나 변형을 견딘 조건과 시험 근거가 있는지 확인합니다.",
    queries: ["어떤 실패를 견딥니까?", "시험이나 구조 기준이 명시돼 있습니까?"],
    negatives: ["견고한 아키텍처를 구성합니다."],
    positives: ["내진 시험을 통과한 견고한 기초 위에 장비를 설치합니다."],
  },
  {
    id: "ko.comprehensive",
    expressions: ["포괄적"],
    message: "포함한 대상과 제외한 대상을 열거할 수 있는지 확인합니다.",
    queries: ["무엇을 모두 포함합니까?", "누락 여부를 확인할 기준이 있습니까?"],
    negatives: ["포괄적인 검토를 수행합니다."],
    positives: ["입력, 출력, 오류와 복구 절차를 모두 포함해 포괄적으로 검토합니다."],
  },
  {
    id: "ko.various",
    expressions: ["다양한"],
    message: "서로 다른 대상이나 조건을 실제로 열거하는지 확인합니다.",
    queries: ["어떤 종류가 있는지 알 수 있습니까?", "복수라는 사실 외에 정보를 더합니까?"],
    negatives: ["다양한 상황을 지원합니다."],
    positives: ["JSON, CSV와 TSV처럼 다양한 입력 형식을 읽습니다."],
  },
  {
    id: "ko.essential",
    expressions: ["본질적"],
    message: "분야에서 정한 필수 속성이나 정의가 있는지 확인합니다.",
    queries: ["그 속성이 없으면 대상이 달라집니까?", "단순히 중요하다는 평가를 대신합니까?"],
    negatives: ["문서 검토는 본질적인 작업입니다."],
    positives: ["납품을 불가능하게 하는 위반을 본질적 계약 위반으로 정의합니다."],
  },
  {
    id: "ko.the-relevant",
    expressions: ["해당"],
    message: "가까운 문장에서 하나의 대상을 가리키는지 확인합니다.",
    queries: ["어떤 명사를 다시 가리키는지 하나로 정해집니까?", "대상 이름을 직접 반복하는 편이 더 분명합니까?"],
    negatives: ["해당 기능을 실행합니다."],
    positives: ["사용자가 선택한 파일을 읽습니다. 해당 파일이 비어 있으면 검사를 종료합니다."],
  },
  {
    id: "ko.related",
    expressions: ["관련"],
    message: "두 대상의 관계가 무엇인지 확인합니다.",
    queries: ["무엇과 어떤 이유로 연결됩니까?", "대상 이름이나 조건을 명시할 수 있습니까?"],
    negatives: ["관련 데이터를 확인합니다."],
    positives: ["결제 오류와 관련된 요청 로그를 확인합니다."],
  },
  {
    id: "ko.this-content",
    expressions: ["이 내용"],
    message: "앞 문장이나 절 가운데 하나의 내용을 가리키는지 확인합니다.",
    queries: ["독자가 하나의 선행 문장을 선택할 수 있습니까?", "가리키는 규칙이나 결론을 문장에 직접 명시할 수 있습니까?"],
    negatives: ["이 내용을 다음 단계에 반영합니다."],
    positives: ["이 내용은 직전 문장의 오류 처리 규칙을 가리킵니다."],
  },
  {
    id: "ko.result",
    expressions: ["결과"],
    message: "어떤 입력과 계산에서 나온 값인지 확인합니다.",
    queries: ["앞 단계의 행동과 산출물이 연결됩니까?", "합계, 판정값 또는 생성된 파일처럼 구체적인 결과를 명시할 수 있습니까?"],
    negatives: ["결과를 다음 작업에 사용합니다."],
    positives: ["주문 금액을 합산한 결과를 영수증의 합계로 표시합니다."],
  },
  {
    id: "ko.output",
    expressions: ["출력"],
    message: "무엇을 어느 스트림, 파일 또는 화면에 기록하는지 확인합니다.",
    queries: ["출력 형식과 목적지가 드러납니까?", "함수의 반환값과 프로세스가 출력 스트림에 기록하는 값을 구분합니까?"],
    negatives: ["출력을 확인합니다."],
    positives: ["표준 출력에 JSON 객체 하나를 기록합니다."],
  },
  {
    id: "ko.data",
    expressions: ["데이터"],
    message: "값의 종류, 필드와 출처를 확인할 수 있는지 판정합니다.",
    queries: ["어떤 값을 어디에서 읽습니까?", "업무 분야에서 해당 값을 가리키는 구체적인 이름이 있습니까?"],
    negatives: ["데이터를 처리합니다."],
    positives: ["주문 데이터의 `total` 열을 합산합니다."],
  },
  {
    id: "ko.feature",
    expressions: ["기능"],
    message: "사용자가 수행할 수 있는 구체적인 행동을 가리키는지 확인합니다.",
    queries: ["어떤 입력과 결과가 있는지 알 수 있습니까?", "모듈, 함수 또는 화면 이름을 명시할 수 있습니까?"],
    negatives: ["해당 기능을 개선합니다."],
    positives: ["파일 업로드 기능은 CSV 파일을 받아 주문 목록을 만듭니다."],
  },
  {
    id: "ko.actual-measurement",
    mode: "hangul-start",
    expressions: ["실측", "미실측", "재실측", "정밀실측", "현장실측"],
    message: "실행이나 기능 확인을 뜻하면 확인한 동작을 명시합니다. 수치를 보고할 때는 측정 대상, 방법과 결과를 밝힙니다.",
    queries: [
      "직접 측정한 값, 추정치, 기존 기록에서 집계한 값, 기능의 실행 여부 중 무엇을 확인했습니까?",
      "어떤 환경과 방법으로 무엇을 확인했습니까?",
      "직접 측정한 값을 계산값과 구별하는 용례이거나 분야에서 정한 명칭 또는 정확한 인용입니까?",
    ],
    negatives: ["VoiceOver를 실측했다.", "번들 크기는 아직 미실측이다."],
    positives: [
      "VoiceOver를 켜고 알림이 음성으로 안내되는지 확인했다.",
      "번들 크기는 아직 측정하지 않았다.",
      "표준 빌드에서 대상 청크의 gzip 크기를 측정했다. 합계는 31,887바이트였다.",
      "현장 실측값과 설계 도면의 치수를 대조한다.",
    ],
  },
  {
    id: "ko.unintended-inclusion",
    mode: "hangul-start",
    expressions: ["혼입", "미혼입", "이물혼입", "교차혼입", "데이터혼입", "로그혼입", "문구혼입"],
    message: "포함된 항목과 그 위치를 명시합니다. 제외해야 하는 항목이면 제외 기준도 밝힙니다.",
    queries: [
      "어떤 값이나 문구가 어느 집계, 출력 또는 문서에 포함됐습니까?",
      "잘못 포함된 사실을 보고합니까? 포함되지 않도록 적용할 규칙을 설명합니까?",
      "이물 혼입처럼 분야에서 뜻이 정해진 표현이거나 정확한 인용입니까?",
    ],
    negatives: ["경고 메시지 혼입으로 테스트가 실패했다.", "집계표에 개발 데이터가 혼입되지 않도록 한다."],
    positives: [
      "표준 오류의 경고가 비교 대상 출력에 포함돼 테스트가 실패했다.",
      "개발 환경의 주문은 운영 보고서 집계에서 제외한다.",
      "포장 공정에서 이물 혼입 여부를 검사한다.",
    ],
  },
  {
    id: "ko.mixing",
    mode: "hangul-start",
    expressions: ["혼합", "한영혼합", "언어혼합", "데이터혼합", "색상혼합"],
    message: "어떤 항목을 어디에 함께 사용하며 어떤 방식으로 표시, 처리 또는 집계하는지 명시합니다.",
    queries: [
      "어떤 항목을 함께 표시하거나 처리합니까? 구성 요소, 비율 또는 처리 순서가 필요합니까?",
      "값을 합산합니까? 여러 형식의 입력을 같은 실행에서 처리합니까?",
      "혼합 정밀도처럼 정해진 기술 용어이거나 정확한 인용입니까?",
    ],
    negatives: ["성공과 실패가 혼합된 경우를 테스트한다.", "운영과 개발 수치를 혼합한다."],
    positives: [
      "성공 요청과 실패 요청을 함께 실행하고 CSV의 지연 시간 백분위수가 성공 요청만으로 계산되는지 확인한다.",
      "운영 환경과 개발 환경에서 집계한 요청 수를 합산한다.",
      "혼합 정밀도 학습에 16비트와 32비트 부동 소수점 형식을 사용한다.",
    ],
  },
  {
    id: "ko.budget",
    mode: "noun",
    terms: [{ lemma: "예산하다", pos: "verb" }],
    expressions: [
      "예산", "예산안", "예산액", "예산한도", "예산초과", "예산소진", "예산배정",
      "시간예산", "토큰예산", "입력예산", "출력예산", "성능예산", "오류예산", "컨텍스트예산",
    ],
    message: "시간, 토큰 수와 크기는 실제 상한, 목표값, 배정량 또는 사용량을 단위와 함께 명시합니다.",
    queries: [
      "예정된 비용이나 수입과 지출 계획을 가리킵니까?",
      "상한, 목표값, 배정량, 이미 사용한 양, 남은 허용량 중 무엇입니까? 단위와 적용 대상 또는 기간은 무엇입니까?",
      "SLO에서 계산한 오류 예산처럼 분야에서 정의한 용어이거나 정확한 인용입니까?",
    ],
    negatives: ["토큰 예산은 2,000이다.", "검토 시간 예산이 소진됐다.", "번들 크기 예산은 200 KiB다."],
    positives: [
      "응답당 출력 토큰 상한은 2,000개다.",
      "검토에 허용된 10분이 지났다.",
      "압축한 자바스크립트 번들 크기는 200 KiB 이하여야 한다.",
      "상반기 교육 예산에 강사료 500만 원을 배정했다.",
      "요청 성공률 SLO가 99.9%일 때 오류 예산은 측정 기간의 전체 요청 중 0.1%다.",
    ],
  },
  {
    id: "ko.behavior",
    mode: "noun",
    terms: [{ lemma: "동작하다", pos: "verb" }],
    expressions: ["동작"],
    message: "문서의 작성 규칙, 목적과 용도를 기준으로 무엇이 어떤 조건에서 실행되고 어떤 결과가 나타나는지 확인합니다.",
    queries: [
      "실행 조건, 수행 절차 또는 확인할 결과를 명시할 수 있습니까?",
      "문서에서 정의했거나 기술 명세에서 같은 뜻으로 사용하는 용어입니까?",
    ],
    negatives: ["저장 버튼의 동작을 개선합니다."],
    positives: [
      "저장 버튼을 누르면 편집 내용이 초안으로 저장됩니다.",
      "이 센서의 동작 전압은 3.3 V입니다.",
    ],
  },
  {
    id: "ko.work",
    expressions: ["업무"],
    message: "정해진 책임이나 업무 분류를 가리키는지, 구체적인 행동을 생략했는지 확인합니다.",
    queries: [
      "누가 무엇을 검사하거나 기록하거나 승인합니까?",
      "서비스 이용을 설명한다면 사용자가 하는 행동과 서비스 응답을 명시할 수 있습니까?",
      "조직에서 정한 책임이나 분야에서 쓰는 분류명입니까?",
    ],
    negatives: ["업무 흐름을 개선합니다."],
    positives: ["이 업무는 승인된 배치 작업의 실행과 처리 상태 기록을 뜻합니다."],
  },
  {
    id: "ko.status",
    expressions: ["지위"],
    message: "권리나 자격을 뜻하는 정확한 용어인지, 대상의 상태나 역할을 대신하는지 확인합니다.",
    queries: [
      "법률상 권리나 자격처럼 분야에서 정한 의미입니까?",
      "대상의 상태, 역할 또는 권한을 더 정확하게 설명할 수 있습니까?",
      "누가 어떤 조건에서 그 지위를 얻거나 바꿉니까?",
    ],
    negatives: ["구성 요소의 지위를 변경합니다."],
    positives: ["법률상 지위는 계약 체결일의 법률에 따라 판단합니다."],
  },
  {
    id: "ko.consumption",
    expressions: ["소비"],
    message: "자원 사용량을 뜻하는 정확한 용어인지, 무엇을 얼마나 사용하는지 빠뜨리는 표현인지 확인합니다.",
    queries: [
      "전력, 메모리 또는 다른 자원 가운데 무엇을 사용합니까?",
      "사용량과 측정 단위를 명시할 수 있습니까?",
      "경제나 기술 분야에서 정한 소비 개념이라서 유지해야 합니까?",
    ],
    negatives: ["자원 소비를 줄입니다."],
    positives: ["전력 소비량을 시간별로 측정합니다."],
  },
  {
    id: "ko.task",
    mode: "noun",
    terms: [{ lemma: "일하다", pos: "verb" }],
    expressions: ["일"],
    message: "맡은 책임과 실제로 수행할 절차를 구분합니다.",
    queries: ["해야 할 절차나 맡은 책임을 구체적으로 설명할 수 있습니까?"],
    negatives: ["다음 일을 진행한다."],
    positives: ["설치 명령을 실행한다."],
  },
  {
    id: "ko.operation",
    mode: "noun",
    terms: [{ lemma: "작업하다", pos: "verb" }],
    expressions: ["작업"],
    message: "‘작업’이 가리키는 행동, 절차 또는 준수할 규칙을 확인합니다. 실제 명칭을 인용할 때는 표기를 유지합니다.",
    queries: [
      "서비스 이용을 설명한다면 사용자가 무엇을 하고 서비스에서 어떤 응답을 받습니까?",
      "‘작업 프로세스’라면 어떤 단계가 어떤 순서로 진행됩니까? ‘작업 수칙’이라면 어떤 조건에서 무엇을 지켜야 합니까?",
      "원문에서 확인할 수 있는 절차, 수칙, 화면 항목의 이름이나 뜻이 정해진 기술 용어입니까?",
    ],
    negatives: ["작업을 진행한다.", "등본 발급 작업을 수행한다.", "작업 프로세스와 작업 수칙을 따른다."],
    positives: [
      "설치 안내를 수정한다.",
      "주민등록표 등본 발급을 신청한다.",
      "배포 전 설정을 백업한다. 배포 후 서비스 상태를 확인한다.",
      "배포 전에는 내부 문서 ‘배포 작업 수칙’에 따라 운영 저장소의 쓰기 권한을 확인한다.",
    ],
  },
  {
    id: "ko.assignment",
    mode: "noun",
    expressions: ["과업"],
    message: "실제로 맡은 활동과 완료 조건을 확인합니다.",
    queries: [
      "사용자가 서비스에서 달성하려는 목표나 다음 행동을 명시할 수 있습니까?",
      "문서에서 정한 과업 명칭이나 완료 조건이 있습니까?",
    ],
    negatives: ["다음 과업을 수행한다."],
    positives: ["기존 설정과 배포 설정의 차이를 기록한다."],
  },
  {
    id: "ko.actor",
    mode: "noun",
    expressions: ["사람", "인간"],
    message: "행동이나 권한이 다른 주체를 구별해야 하는지 확인합니다.",
    queries: [
      "서비스 규칙이나 실행 기록에서 실제로 행동한 주체의 역할을 확인할 수 있습니까?",
      "자동 실행과 직접 확인을 구별하는 표현입니까?",
    ],
    negatives: ["사람이 신청서를 제출하고 다른 사람이 첨부 서류를 검토한다."],
    positives: [
      "신청자가 신청서를 제출한다. 심사 담당자가 첨부 서류를 검토한다.",
      "사람이 직접 확인해야 하는 항목은 자동 승인에서 제외한다.",
    ],
  },
  {
    id: "ko.axis",
    mode: "noun",
    expressions: ["축"],
    message: "비교나 분류의 기준을 전달하는지, 방향을 나타내는 기술 용어인지 확인합니다.",
    queries: ["실제 평가 기준이나 분류 기준은 무엇입니까?", "좌표나 배치 방향을 가리킵니까?"],
    negatives: ["두 축으로 대안을 비교한다."],
    positives: ["비용과 신뢰성을 기준으로 대안을 비교한다.", "차트의 가로 축에 월을 표시한다."],
  },
  {
    id: "ko.body",
    mode: "noun",
    expressions: ["본문"],
    message: "문서의 내용, 화면 영역 또는 실제 UI 표기 중 무엇을 가리키는지 확인합니다.",
    queries: ["화면에서 확인된 영역의 이름이나 기능을 명시할 수 있습니까?", "문서의 본문이나 화면에 표시된 이름입니까?"],
    negatives: ["본문에 등록된 카드를 표시한다."],
    positives: ["결제 수단 영역에 등록된 카드를 표시한다.", "안내서 본문에 신청 조건을 기록한다."],
  },
  {
    id: "ko.table-positions",
    mode: "table-position",
    expressions: [
      "행", "열", "행번호", "열번호", "행잠금", "행단위", "행높이", "열너비", "열이름",
      "빈행", "헤더행", "데이터행", "상태열",
    ],
    message: "표, 화면, 데이터 구조에서 해당 표현을 명시적으로 허용한 지시가 있는지 확인합니다. 허용 범위 밖에서는 셀 주소나 레코드 종류처럼 실제 대상을 명시합니다.",
    queries: [
      "발견한 표현이 표의 위치, 화면 항목 또는 데이터 구조를 뜻합니까?",
      "이번 결과물에 적용되는 지시가 해당 표현의 사용을 명시적으로 허용하거나 요구합니까? 표 좌표, SQL 스키마와 잠금 단위에도 이 조건을 적용합니다.",
      "셀 주소, 화면 항목 이름, 저장하는 레코드의 종류 또는 실제 필드 이름으로 대상을 명시할 수 있습니까?",
    ],
    negatives: [
      "답장 대기 위젯에서 행을 선택한다.",
      "스프레드시트의 3행 2열을 선택한다.",
      "주문 테이블에 상태 열을 추가한다.",
      "수정할 주문에 행 잠금을 적용한다.",
    ],
    positives: [
      "답장 대기 항목을 선택하면 연결된 Teams 채팅이 열린다.",
      "스프레드시트에서 B3 셀을 선택한다.",
      "주문 테이블에 `status` 컬럼을 추가한다.",
      "수정 대상 주문 레코드에 잠금을 적용한다.",
    ],
  },
  {
    id: "ko.line",
    mode: "noun",
    numbered: true,
    expressions: [
      "줄", "줄번호", "줄바꿈", "줄간격", "줄수", "줄씩", "줄짜리",
      "한줄", "두줄", "세줄", "한줄씩", "빈줄", "첫줄", "마지막줄",
    ],
    message: "표시 단위, 코드 위치 또는 목록 항목을 뜻하면 명시적으로 허용한 지시가 있는지 확인합니다. 허용 범위 밖에서는 실제 위치나 항목 이름을 명시합니다.",
    queries: [
      "동사 ‘줄이다’의 활용형이나 ‘사용할 줄 안다’의 의존 명사입니까?",
      "이번 결과물에 적용되는 지시가 해당 표현을 명시적으로 허용하거나 요구합니까? 코드 위치, 표시 단위와 공식 명칭에도 이 조건을 적용합니다.",
      "파일 이름과 라인 번호, 표시 한도, 개행 조건 또는 항목 이름으로 실제 대상을 명시할 수 있습니까?",
    ],
    negatives: ["검수 목록에 상품 줄을 추가한다.", "제목은 최대 2줄로 표시한다.", "scan.mjs의 42번째 줄을 확인한다."],
    positives: ["검수 목록에 상품 항목을 추가한다.", "제목은 최대 2라인으로 표시한다.", "`scan.mjs:42`를 확인한다."],
  },
  {
    id: "ko.cell",
    mode: "noun",
    numbered: true,
    expressions: ["칸", "입력칸", "선택칸", "빈칸", "한칸", "두칸", "세칸", "한칸씩", "칸번호", "칸수", "칸씩", "칸짜리"],
    message: "화면 항목이나 구획을 뜻하면 명시적으로 허용한 지시가 있는지 확인합니다. 허용 범위 밖에서는 입력란, 셀 또는 슬롯처럼 실제 대상을 명시합니다.",
    queries: [
      "이번 결과물에 적용되는 지시가 해당 표현을 명시적으로 허용하거나 요구합니까? 화면이나 프로젝트에서 정한 명칭에도 이 조건을 적용합니다.",
      "사용자가 값을 입력하는 입력란, 표에서 선택하는 셀 또는 대상을 배치하는 슬롯 중 무엇을 뜻합니까?",
    ],
    negatives: ["일일 한도에 도달하면 두 칸을 끈다.", "표의 빈칸만 선택한다."],
    positives: ["일일 한도에 도달하면 링크 입력란과 메모 입력란을 비활성화한다.", "표에서 비어 있는 셀만 선택한다."],
  },
  {
    id: "ko.level",
    mode: "noun",
    numbered: true,
    expressions: ["깊이", "계층", "층"],
    message: "측정 기준과 실제 관계를 확인합니다. 화면 영역을 뜻하면 위치와 표시 내용을 명시합니다.",
    queries: [
      "확대 배율이나 중첩 단계 수를 뜻합니까? 단계를 센다면 기준점은 어디입니까?",
      "부모와 자식의 관계, 권한 상속 방향, 모듈 의존 관계, 화면 배치 중 무엇을 설명합니까?",
      "정해진 탐색 깊이, 아키텍처의 계층 이름 또는 실제 건물의 층수입니까?",
    ],
    negatives: ["깊이 확대해도 여백이 일정하다.", "멤버 항목의 둘째 층에 핸들을 표시한다.", "권한 계층을 적용한다."],
    positives: [
      "확대 배율을 높여도 여백이 일정하다.",
      "멤버 항목 아래쪽에 계정 핸들을 표시한다.",
      "하위 팀은 상위 팀의 저장소 쓰기 권한을 상속한다.",
      "최대 탐색 깊이를 6수로 제한한다.",
    ],
  },
  {
    id: "ko.regression",
    mode: "noun",
    expressions: ["회귀", "회귀테스트"],
    message: "테스트나 변경 기록에서 검증 조건과 기대 동작 또는 확인한 결과를 명시합니다.",
    queries: [
      "수정한 결함을 확인합니까, 변경 후에도 기존 동작이 유지되는지 확인합니까?",
      "어떤 입력과 실행 조건에서 어떤 동작을 기대합니까? 검증을 실행했다면 실제로 어떤 결과를 확인했습니까?",
      "‘선형 회귀’와 같은 기술 용어 또는 정확한 인용입니까?",
    ],
    negatives: ["회귀 테스트를 추가한다.", "회귀 방지.", "회귀 없음."],
    positives: [
      "새 공시가 없어도 기존 공시의 누락된 임베딩을 채우는지 확인한다.",
      "기존 단위 테스트 10개가 모두 통과했다.",
    ],
  },
  {
    id: "ko.succession",
    mode: "noun",
    terms: [{ lemma: "계승하다", pos: "verb" }],
    expressions: ["계승"],
    message: "이전 상태와 새 상태의 관계를 확인합니다.",
    queries: [
      "클래스 상속, 규칙 유지, 설정값 복사, 권한 이전 중 어떤 관계나 변경이 확인됩니까?",
      "전통문화처럼 전달과 지속을 뜻하는 정확한 표현입니까?",
    ],
    negatives: ["새 버전에서 기존 설정을 계승한다."],
    positives: ["마이그레이션 시 기존 알림 설정값을 새 설정 파일에 복사한다.", "교육 과정에 전통문화 계승 활동을 포함한다."],
  },
  {
    id: "ko.process",
    mode: "noun",
    terms: [{ lemma: "처리하다", pos: "verb" }, { lemma: "처리되다", pos: "verb" }],
    expressions: ["처리"],
    message: "검토 이후 수행할 절차를 확인합니다.",
    queries: ["승인, 반려, 저장 중 실제로 수행하는 절차는 무엇입니까?"],
    negatives: ["검토한 신청서를 처리한다."],
    positives: ["승인한 신청서를 등록한다."],
  },
  {
    id: "ko.details",
    mode: "noun",
    expressions: ["내역"],
    message: "조회하거나 기록할 정보의 종류를 확인합니다.",
    queries: ["결제 내역이나 환불 사유처럼 어떤 기록인지 구별할 수 있습니까?"],
    negatives: ["내역을 확인하고 내역을 기록한다."],
    positives: ["결제 내역을 확인하고 환불 사유를 기록한다."],
  },
  {
    id: "ko.evidence",
    mode: "noun",
    expressions: ["근거"],
    message: "어떤 자료나 관찰 결과, 선택 이유를 가리키는지 확인합니다.",
    queries: [
      "독자가 판단을 확인하려면 어떤 자료나 결과를 살펴봐야 합니까?",
      "앞뒤 문장에 판단을 뒷받침하는 자료나 이유가 이미 명시되어 있습니까?",
    ],
    negatives: ["요구사항을 충족한 근거를 제시한다."],
    positives: [
      "검색 결과와 내려받은 파일의 책 제목을 대조해 빠진 제목이 있는지 보고한다.",
      "환불을 승인한 근거는 같은 주문에 결제가 두 번 기록된 거래 명세다.",
    ],
  },
  {
    id: "ko.original-text",
    mode: "noun",
    expressions: ["원문"],
    message: "원본 텍스트를 가리키는지, 개편 전 화면이나 화면의 특정 영역을 가리키는지 확인합니다.",
    queries: [
      "비교 기준이 되는 원본 문서를 뜻합니까, 수정 전 텍스트를 뜻합니까?",
      "화면 전체를 가리킵니까, 주요 콘텐츠 영역이나 특정 기능 영역을 가리킵니까? 화면의 버전과 영역의 이름이나 기능을 확인할 수 있습니까?",
      "경고가 발생한 위치를 설명한다면 어떤 파일이나 문장을 검사했습니까?",
      "번역의 출발점인 텍스트를 뜻하거나 화면에 표시된 ‘원문’이라는 이름을 인용합니까?",
    ],
    negatives: ["원문을 확인한다.", "원문에 있던 결제 수단 목록을 유지한다."],
    positives: [
      "통합 설치 안내를 원본 문서인 두 README와 대조한다.",
      "수정 전 텍스트와 수정안을 비교한다.",
      "경고가 표시된 문장을 검사 대상 파일에서 확인한다.",
      "번역문을 영어 원문과 대조한다.",
      "개편 전 화면의 결제 수단 영역에 표시되던 목록을 유지한다.",
    ],
  },
  {
    id: "ko.note",
    mode: "word",
    terms: [{ lemma: "적다", pos: "verb" }],
    expressions: ["적다"],
    message: "기록할 항목과 위치를 확인하고 수량을 나타내는 용례도 구별합니다.",
    queries: ["무엇을 어디에 기록합니까? 수량이 적다는 뜻입니까?"],
    negatives: ["오류를 적는다."],
    positives: ["실패한 파일의 이름을 로그에 기록한다."],
  },
  {
    id: "ko.write",
    mode: "word",
    terms: [{ lemma: "쓰다", pos: "verb" }],
    expressions: ["쓰다"],
    message: "문서의 작성 규칙과 용도에 맞춰 수행하는 절차와 대상을 구체적으로 밝힐 수 있는지 확인합니다.",
    queries: [
      "어떤 문서를 작성하거나 어떤 값을 어디에 기록 또는 출력합니까?",
      "어떤 도구, 형식 또는 표현을 어떤 목적으로 사용합니까?",
      "인용문이나 정해진 명칭이라서 표기를 유지해야 합니까?",
    ],
    negatives: ["결과를 쓴다.", "여기서는 표준 도구를 쓴다."],
    positives: [
      "변환한 행 수를 로그에 기록한다.",
      "변환 결과를 표준 출력에 기록한다.",
      "JSON을 검사하기 위해 jq를 사용한다.",
    ],
  },
  {
    id: "ko.send",
    mode: "word",
    terms: [{ lemma: "보내다", pos: "verb" }],
    expressions: ["보내다"],
    message: "문서의 작성 규칙, 목적과 용도에 맞춰 전달할 내용, 도착 지점과 전달 방식을 구체적으로 밝힐 수 있는지 확인합니다.",
    queries: [
      "어떤 내용을 어디로 어떤 방식으로 전달합니까?",
      "네트워크 전송, 메시지 발송 또는 출력 스트림에 기록하는 절차 중 무엇을 뜻합니까?",
      "공식 화면 문구나 인용문이라서 표기를 유지해야 합니까?",
    ],
    negatives: ["결과를 보낸다."],
    positives: [
      "검사 결과를 서버에 JSON으로 전송한다.",
      "결제 영수증을 이메일로 발송한다.",
      "검사 결과를 표준 출력에 기록한다.",
    ],
  },
  {
    id: "ko.fix",
    mode: "word",
    terms: [{ lemma: "고치다", pos: "verb" }],
    expressions: ["고치다"],
    message: "문서의 작성 규칙과 용도에 맞춰 무엇을 어떻게 수정하는지 명시할 수 있는지 확인합니다.",
    queries: [
      "문구 교정, 값 정정, 결함 수정, 장비 수리 중 무엇을 뜻합니까?",
      "변경 대상과 수정할 내용을 구체적으로 설명할 수 있습니까?",
    ],
    negatives: ["문구를 고친다."],
    positives: [
      "설치 안내의 옵션 이름을 실제 명령과 일치하도록 수정한다.",
      "거래 명세의 잘못된 날짜를 정정한다.",
      "고장 난 전원 장치를 수리한다.",
    ],
  },
  {
    id: "ko.notify",
    mode: "word",
    terms: [{ lemma: "알리다", pos: "verb" }],
    expressions: ["알리다"],
    message: "‘알림’은 특정 사건이나 상태 변화를 수신자에게 통지하는 기능 또는 그 통지를 가리킬 때만 유지합니다.",
    queries: [
      "통지가 발송되는 조건과 수신 대상을 실제 기능이나 명세에서 확인할 수 있습니까?",
      "질문에 답하거나 화면에 사용법을 안내하는 상황이라면 무엇을 설명하거나 표시해야 합니까?",
    ],
    negatives: ["설치 방법을 알려주세요.", "설치 화면에 사용 방법 알림을 표시한다."],
    positives: [
      "설치 절차를 순서대로 설명해 주세요.",
      "설치 화면에 사용 방법을 표시한다.",
      "주문이 취소되면 구매자에게 취소 알림을 전송한다.",
    ],
  },
  {
    id: "ko.read",
    mode: "word",
    terms: [{ lemma: "읽다", pos: "verb" }],
    expressions: ["읽다"],
    message: "열람 여부와 내용을 검증했다는 주장을 구분합니다.",
    queries: ["문서 열람 자체를 보고합니까? 확인한 내용도 설명해야 합니까?"],
    negatives: ["문서를 읽고 진행한다."],
    positives: ["설치 안내에서 실행할 명령을 확인한다."],
  },
  {
    id: "ko.see",
    mode: "word",
    terms: [{ lemma: "보다", pos: "verb" }],
    expressions: ["보다"],
    message: "무엇을 관찰하거나 비교해야 하는지 확인합니다.",
    queries: ["열람, 비교, 검사 중 어떤 행동을 뜻합니까?"],
    negatives: ["설정을 보고 결정한다."],
    positives: ["두 설정의 제한 시간을 비교한다."],
  },
  {
    id: "ko.pull-along",
    mode: "word",
    terms: [
      { lemma: "끌다", pos: "verb" },
      { lemma: "끌어오다", pos: "verb" },
    ],
    expressions: ["끌다"],
    message: "드래그로 옮기는 물체, 조회하는 데이터 또는 포함하는 항목을 명시합니다.",
    queries: [
      "화면에서 무엇을 어디로 드래그합니까?",
      "데이터를 조회하거나 특정 항목을 새 목록에 포함합니까?",
    ],
    negatives: ["선행 문항을 끌어온다."],
    positives: ["선택한 문항을 푸는 데 필요한 선행 문항을 학습 목록에 추가한다."],
  },
  {
    id: "ko.weave",
    mode: "word",
    terms: [{ lemma: "엮다", pos: "verb" }],
    expressions: ["엮다"],
    message: "연결하거나 합성하는 대상과 적용 기준을 확인합니다.",
    queries: [
      "기록을 어떤 키나 시간 범위로 같은 사건에 연결합니까?",
      "이미지나 음성은 어떤 순서와 형식으로 합성합니까?",
    ],
    negatives: ["장애 신호를 엮는다."],
    positives: ["작업 ID가 같고 30분 이내에 감지된 장애 신호를 같은 사건에 연결한다."],
  },
  {
    id: "ko.group",
    mode: "word",
    terms: [{ lemma: "묶다", pos: "verb" }],
    expressions: ["묶다"],
    message: "항목을 분류하는 기준과 생성할 단위를 명시합니다.",
    queries: [
      "무엇을 어떤 조건으로 한 그룹, 파일 또는 요청에 포함합니까?",
    ],
    negatives: ["업데이트를 묶는다."],
    positives: ["마이너 및 패치 업데이트를 한 PR로 제출한다."],
  },
  {
    id: "ko.pull",
    mode: "word",
    terms: [{ lemma: "당기다", pos: "verb" }],
    expressions: ["당기다"],
    message: "실제 제스처, 화면 배치 변경 또는 일정 변경을 구별합니다.",
    queries: [
      "무엇을 어느 방향으로 이동합니까?",
      "일정을 조정한다면 변경 전후의 시각은 언제입니까?",
    ],
    negatives: ["회의 시작을 당긴다."],
    positives: ["회의 시작 시각을 14시에서 13시로 변경한다.", "목록 맨 위에서 아래로 당겨 새로고침한다."],
  },
  {
    id: "ko.push-or-delay",
    mode: "word",
    terms: [
      { lemma: "밀다", pos: "verb", bare: false },
      { lemma: "밀리다", pos: "verb" },
    ],
    expressions: ["밀다", "밀리다"],
    message: "푸시, 병합, 배포, 상태 전송 또는 일정 변경 중 실제로 수행한 동작과 대상을 명시합니다.",
    queries: [
      "원격 브랜치에 푸시합니까, 변경을 병합합니까, 배포를 실행합니까?",
      "상태를 전송한다면 송신 주체와 수신 대상은 무엇입니까?",
      "시각이나 순서가 바뀌었습니까? 물체나 화면 요소를 이동한다면 방향은 어디입니까?",
    ],
    negatives: ["변경 커밋을 원격에 민다.", "서버가 대전 상태를 브라우저에 SSE로 밀어 준다.", "화요일 배포가 목요일로 밀렸다."],
    positives: [
      "변경 커밋을 원격 브랜치에 푸시한다.",
      "서버가 대전 상태를 브라우저에 SSE로 전송한다.",
      "배포 일정을 화요일에서 목요일로 변경했다.",
    ],
  },
  {
    id: "ko.release-or-resolve",
    mode: "word",
    terms: [
      { lemma: "풀다", pos: "verb", bare: false },
      { lemma: "풀리다", pos: "verb" },
    ],
    expressions: ["풀다", "풀리다"],
    message: "해제할 제약, 해결한 충돌 또는 변환할 데이터처럼 실제 대상과 동작을 명시합니다.",
    queries: [
      "잠금을 해제합니까, 제한을 완화합니까, 접근 권한을 부여합니까? 조건은 무엇입니까?",
      "병합 충돌을 해결했다면 어느 파일에서 무엇을 수정했습니까?",
      "압축을 해제합니까, 데이터를 다른 형식으로 직렬화합니까? 입력과 출력 형식은 무엇입니까?",
    ],
    negatives: [
      "수정 결과가 오면 문서 잠금을 푼다.",
      "CSS 병합 충돌을 푼 뒤 누락된 닫는 괄호 두 개를 복구했다.",
      "노드 변수를 YAML로 풀어 임시 파일에 저장한다.",
    ],
    positives: [
      "수정 요청의 결과가 도착하면 문서 잠금을 해제한다.",
      "CSS 병합 충돌을 해결한 뒤 누락된 닫는 괄호 두 개를 복구했다.",
      "노드 변수를 YAML로 직렬화해 임시 파일에 저장한다.",
    ],
  },
  {
    id: "ko.tangle",
    mode: "word",
    terms: [{ lemma: "꼬이다", pos: "verb" }],
    expressions: ["꼬이다"],
    message: "실패가 발생한 조건과 확인한 결과를 명시합니다. 추정한 원인은 관찰한 사실과 구별합니다.",
    queries: [
      "어떤 조건에서 중복 실행, 순서 변경 또는 예상과 다른 화면 전환이 발생했습니까?",
      "실행 기록에서 무엇을 관찰했으며 어떤 원인을 확인했습니까?",
      "전선이나 실처럼 물리적으로 얽힌 상태를 설명하는 표현입니까?",
    ],
    negatives: ["서버를 재시작하면 실행 상태가 꼬일 수 있다.", "뒤로 가기 꼬임을 수정했다."],
    positives: [
      "서버 재시작 후 기존 자동화가 실행 중인 장비에서 다시 시작하면 두 번째 프로세스가 실행될 수 있다.",
      "등록 완료 화면에서 뒤로 가기를 선택하면 완료 화면이 다시 표시되는 문제를 수정했다.",
    ],
  },
  {
    id: "ko.open",
    mode: "word",
    terms: [{ lemma: "열다", pos: "verb" }],
    expressions: ["열다"],
    message: "대상을 열람하거나 표시하는 동작과 접근 허용을 구별합니다.",
    queries: [
      "문서, 화면, 대화 상자 중 무엇을 표시합니까?",
      "API나 포트를 가리킨다면 누가 어떤 조건에서 접근할 수 있습니까?",
    ],
    negatives: ["관리 기능을 연다."],
    positives: ["관리자에게만 계정 관리 화면에 대한 접근을 허용한다."],
  },
  {
    id: "ko.attach",
    mode: "word",
    terms: [{ lemma: "붙이다", pos: "verb" }],
    expressions: ["붙이다"],
    message: "첨부, 값 추가, 설정 적용 중 실제 동작을 명시합니다.",
    queries: [
      "파일을 첨부합니까, URL에 매개변수를 추가합니까, 화면 요소에 CSS 클래스를 적용합니까?",
    ],
    negatives: ["모달에 클래스를 붙인다."],
    positives: ["스크롤 숨김이 활성화되면 모달 콘텐츠에 vs-hide-scroll CSS 클래스를 적용한다."],
  },
  {
    id: "ko.set-up",
    mode: "word",
    terms: [{ lemma: "걸다", pos: "verb" }],
    expressions: ["걸다"],
    message: "조건 설정, 잠금 획득, 비동기 실행 중 무엇을 뜻하는지 확인합니다.",
    queries: [
      "적용할 조건이나 획득할 잠금을 명시할 수 있습니까?",
      "비동기 실행이라면 호출자가 완료를 기다립니까?",
    ],
    negatives: ["쿠키 삭제만 걸어 두고 기다리지 않는다."],
    positives: ["보안 저장소의 쿠키 삭제를 시작한 뒤 삭제 완료를 기다리지 않고 반환한다."],
  },
  {
    id: "ko.pass",
    mode: "word",
    terms: [{ lemma: "넘기다", pos: "verb" }],
    expressions: ["넘기다"],
    message: "전달 대상과 전달 방식 또는 탐색할 위치를 명시합니다.",
    queries: [
      "함수 인수나 명령 옵션으로 어떤 값을 전달합니까?",
      "페이지를 전환하거나 다음 단계로 이동하는 동작입니까?",
    ],
    negatives: ["모델을 옵션으로 넘긴다."],
    positives: ["--ball-model 옵션에 모델 가중치 파일의 위치를 지정한다."],
  },
  {
    id: "ko.show",
    mode: "word",
    terms: [{ lemma: "띄우다", pos: "verb" }],
    expressions: ["띄우다"],
    message: "화면에 표시하는 요소와 실제로 실행하는 서비스를 구별합니다.",
    queries: [
      "어떤 대화 상자, 카드 또는 메시지를 표시합니까?",
      "서버나 앱이라면 어떤 설정으로 실행합니까?",
    ],
    negatives: ["복원한 DB로 API를 띄운다."],
    positives: ["복원한 데이터베이스에 연결해 API 서버를 실행한다."],
  },
  {
    id: "ko.run-intransitive",
    mode: "word",
    terms: [{ lemma: "돌다", pos: "verb" }],
    expressions: ["돌다", "돈다"],
    message: "무엇이 어떤 조건에서 실행되거나 반복되는지 확인합니다.",
    queries: [
      "어떤 프로세스나 배치가 실행됩니까? 실행 주기나 시작 조건은 무엇입니까?",
      "회전이나 순환을 뜻하는 정확한 표현입니까?",
    ],
    negatives: ["검사가 돈다."],
    positives: ["PR에 커밋을 추가할 때 통합 테스트가 실행된다."],
  },
  {
    id: "ko.run",
    mode: "word",
    terms: [{ lemma: "돌리다", pos: "verb" }],
    expressions: ["돌리다"],
    message: "실행, 전환, 회전 등 실제 동작과 대상을 명시합니다.",
    queries: [
      "어떤 테스트, 명령 또는 프로세스를 어떤 조건에서 실행합니까?",
      "값을 되돌리거나 화면 요소를 회전하는 동작입니까?",
    ],
    negatives: ["수정 전 코드에서 새 테스트를 돌린다."],
    positives: ["수정 전 코드에서 부모 없는 커밋을 처리하는 테스트를 실행한다."],
  },
  {
    id: "ko.insert",
    mode: "word",
    terms: [{ lemma: "넣다", pos: "verb" }],
    expressions: ["넣다"],
    message: "입력하거나 설정할 값과 적용 위치를 명시합니다.",
    queries: [
      "입력란에 값을 입력합니까, 환경 변수에 값을 설정합니까, 데이터베이스에 레코드를 삽입합니까?",
    ],
    negatives: ["환경 변수에 메모리 제한값을 넣는다."],
    positives: ["JAVA_TOOL_OPTIONS 환경 변수에 JVM 메모리 제한값을 설정한다."],
  },
  {
    id: "ko.exclude",
    mode: "word",
    terms: [{ lemma: "빼다", pos: "verb" }],
    expressions: ["빼다"],
    message: "제외, 삭제, 제거 또는 뺄셈 중 실제 동작을 확인합니다.",
    queries: [
      "대상을 응답이나 계산에서 제외합니까, 저장된 데이터를 삭제합니까?",
      "수치에서 어떤 값을 차감합니까?",
    ],
    negatives: ["숨긴 상품을 뺀다."],
    positives: ["숨김 상태인 상품을 비교 응답에서 제외한다."],
  },
  {
    id: "ko.identify",
    mode: "word",
    terms: [{ lemma: "짚다", pos: "verb" }],
    expressions: ["짚다"],
    message: "식별해야 할 문제나 위치를 확인합니다.",
    queries: ["어떤 문제나 위치를 식별해야 합니까?"],
    negatives: ["문제를 짚는다."],
    positives: ["누락된 입력 항목을 식별한다."],
  },
  {
    id: "ko.call",
    mode: "word",
    terms: [{ lemma: "부르다", pos: "verb", conjugation: "reu" }],
    expressions: ["부르다"],
    message: "이름 지정과 함수 호출을 구분합니다.",
    queries: ["이름을 지정합니까, 기존 이름으로 지칭합니까, 함수를 호출합니까?"],
    negatives: ["등록 함수를 부른다."],
    positives: ["등록 함수를 호출한다."],
  },
  {
    id: "ko.divide",
    mode: "word",
    terms: [{ lemma: "나누다", pos: "verb" }],
    expressions: ["나누다"],
    message: "분류 기준이나 분리할 대상을 확인합니다.",
    queries: ["무엇을 어떤 기준으로 분류하거나 분리합니까?"],
    negatives: ["항목을 나눈다."],
    positives: ["승인 여부에 따라 신청서를 분류한다."],
  },
  {
    id: "ko.keep",
    mode: "word",
    terms: [{ lemma: "두다", pos: "verb" }],
    expressions: ["두다"],
    message: "보존할 내용이나 저장 위치를 확인합니다.",
    queries: ["기존 내용을 보존합니까, 파일을 지정한 위치에 저장합니까?"],
    negatives: ["문서를 그대로 둔다."],
    positives: ["원문의 인용문을 보존한다."],
  },
  {
    id: "ko.reduce",
    mode: "word",
    terms: [reduceTerm],
    expressions: ["줄이다"],
    message: "축약할 내용이나 조정할 수량을 확인합니다.",
    queries: ["축약, 삭제, 수량 조정 중 어떤 변경을 요구합니까?"],
    negatives: ["설명을 줄인다."],
    positives: ["두 번째 문단의 중복 설명을 삭제한다."],
  },
  {
    id: "ko.compose",
    mode: "word",
    terms: [{ lemma: "짜다", pos: "verb" }],
    expressions: ["짜다"],
    message: "작성할 코드나 수립할 계획을 확인합니다.",
    queries: ["코드를 작성합니까, 계획을 수립합니까?"],
    negatives: ["테스트 코드를 짠다."],
    positives: ["테스트 코드를 작성한다."],
  },
  {
    id: "ko.make",
    mode: "word",
    terms: [{ lemma: "만들다", pos: "verb" }],
    expressions: ["만들다"],
    message: "파일 생성과 내용 작성을 구분합니다.",
    queries: ["빈 파일을 생성합니까, 문서 내용을 작성합니까?"],
    negatives: ["요구사항 문서를 만든다."],
    positives: ["요구사항 문서에 승인 조건을 작성한다."],
  },
  {
    id: "ko.gather",
    mode: "word",
    terms: [{ lemma: "모으다", pos: "verb" }],
    expressions: ["모으다"],
    message: "수집할 자료나 통합할 문서를 확인합니다.",
    queries: ["자료를 수집합니까, 여러 문서의 내용을 통합합니까?"],
    negatives: ["설치 안내를 한 문서에 모은다."],
    positives: ["운영체제별 설치 안내를 한 문서로 통합한다."],
  },
  {
    id: "ko.fill",
    mode: "word",
    terms: [{ lemma: "채우다", pos: "verb" }],
    expressions: ["채우다"],
    message: "입력할 값이나 작성할 내용을 확인합니다.",
    queries: ["어느 항목에 어떤 값을 입력하거나 내용을 작성합니까?"],
    negatives: ["빈칸을 채운다."],
    positives: ["완료 기준 항목에 확인할 조건을 작성한다."],
  },
  {
    id: "ko.new",
    mode: "word",
    expressions: ["새"],
    message: "기존 대상과 구별할 이름을 확인합니다.",
    queries: ["기존 대상과 구별할 이름이나 생성 조건을 명시해야 합니까?"],
    negatives: ["새 문서를 확인한다."],
    positives: ["신규 설치 문서를 확인한다."],
  },
  {
    id: "ko.section",
    mode: "noun",
    numbered: true,
    expressions: ["절"],
    message: "문서의 절, 화면 영역, 화면에 표시되는 제목이나 문구 중 무엇을 가리키는지 확인합니다.",
    queries: [
      "문서에서 번호나 제목으로 식별하는 절입니까? 독자가 찾을 수 있는 번호나 제목을 명시할 수 있습니까?",
      "화면 영역을 가리키면 어떤 화면에서 확인할 수 있으며, 영역의 이름이나 기능은 무엇입니까?",
      "표시되는 문구를 가리키면 제목, 안내 문구, 상태 메시지 중 무엇입니까? 화면에 표시되는 문구를 그대로 인용해야 합니까?",
    ],
    negatives: ["설치 절을 확인한다.", "설정 화면에 권한 관리 절을 추가한다.", "저장에 실패하면 오류 절을 표시한다."],
    positives: [
      "Windows 설치 안내를 확인한다.",
      "설정 화면에 ‘권한 관리’ 영역을 추가한다.",
      "저장에 실패하면 오류 메시지를 표시한다.",
      "사용 설명서 제2절 ‘설치’를 확인한다.",
    ],
  },
  {
    id: "ko.until",
    mode: "particle",
    expressions: ["까지"],
    message: "기간이나 담당 범위의 끝을 확인합니다.",
    queries: ["기간의 끝이나 실제 담당 범위가 근거와 일치합니까?"],
    negatives: ["접수부터 승인까지 담당한다."],
    positives: ["신청 기간은 금요일까지다."],
  },
  {
    id: "ko.connect",
    mode: "noun",
    terms: [{ lemma: "연결하다", pos: "verb" }, { lemma: "연결되다", pos: "verb" }],
    expressions: ["연결"],
    message: "연결할 두 대상과 연결 방법을 확인합니다.",
    queries: ["무엇과 무엇을 어떤 방식으로 연결합니까?"],
    negatives: ["두 내용을 연결한다."],
    positives: ["README에 설치 안내로 이동하는 링크를 추가한다."],
  },
];

/** @type {ReadonlyArray<InternalRule>} */
const rules = ruleDefinitions.map((rule) => ({ kind: "literal", mode: "literal", ...rule }));

const FINAL_N = "\u11ab";
const FINAL_L = "\u11af";
const FINAL_M = "\u11b7";
const FINAL_B = "\u11b8";
const FINAL_SS = "\u11bb";
const FINAL_LM = "\u11b1";
const brightVowels = new Set(["\u1161", "\u1169"]);
const contractedVowels = new Map([
  ["\u1162", "\u1162"], // ㅐ + ㅓ → ㅐ
  ["\u1169", "\u116a"], // ㅗ + ㅏ → ㅘ
  ["\u116e", "\u116f"], // ㅜ + ㅓ → ㅝ
  ["\u1175", "\u1167"], // ㅣ + ㅓ → ㅕ
  ["\u116c", "\u116b"], // ㅚ + ㅓ → ㅙ
]);

const endings = {
  adjective: {
    consonant: [
      "다",
      "습니다",
      "습니까",
      "고",
      "지",
      "지만",
      "거나",
      "은데",
      "으면",
      "으니",
      "으며",
      "으면서",
      "도록",
      "게",
      "은",
      "을",
      "던",
      "기",
      "음",
      "겠다",
      "겠고",
      "겠지만",
      "겠습니다",
      "겠습니까",
      "으시다",
      "으시고",
      "으시면",
      "으십니다",
      "으십니까",
      "으셨다",
      "으셨습니다",
      "더라",
      "더니",
      "다고",
      "다는",
      "다면",
    ],
    vowel: [
      "다",
      `${FINAL_B}니다`,
      `${FINAL_B}니까`,
      "고",
      "지",
      "지만",
      "거나",
      `${FINAL_N}데`,
      "면",
      "니",
      "며",
      "면서",
      "도록",
      "게",
      FINAL_N,
      FINAL_L,
      "던",
      "기",
      FINAL_M,
      "겠다",
      "겠고",
      "겠지만",
      "겠습니다",
      "겠습니까",
      "시다",
      "시고",
      "시면",
      "십니다",
      "십니까",
      "셨다",
      "셨습니다",
      "더라",
      "더니",
      `${FINAL_N}다고`,
      `${FINAL_N}다는`,
      `${FINAL_N}다면`,
    ],
  },
  verb: {
    common: [
      "자", "자마자", "다가", "더라도", "더군요",
      "나요", "네요", "죠", "지요", "잖아요", "거든", "거든요",
      "는지", "는지는", "는지를", "는지도", "는지만", "는가", "는데도",
      "고서", "고도", "고는", "고요", "든지",
    ],
    consonant: [
      "다",
      "는다",
      "습니다",
      "습니까",
      "고",
      "지",
      "지만",
      "거나",
      "는데",
      "으면",
      "으니",
      "으며",
      "으면서",
      "도록",
      "게",
      "는",
      "은",
      "을",
      "던",
      "기",
      "음",
      "겠다",
      "겠고",
      "겠지만",
      "겠습니다",
      "겠습니까",
      "으시다",
      "으시고",
      "으시면",
      "으십니다",
      "으십니까",
      "으셨다",
      "으셨습니다",
      "더라",
      "더니",
      "는다고",
      "는다는",
      "는다면",
      "으세요", "으십시오", "으신", "으셔서", "으셨어요", "으실",
      "으려고", "으려면", "으러", "으니까", "으므로", "으면서도",
      "을지", "을지는", "을지를", "을지도", "을까", "을까요", "을수록", "을지라도",
      "을게", "을게요", "을래", "을래요",
    ],
    vowel: [
      "다",
      `${FINAL_N}다`,
      `${FINAL_B}니다`,
      `${FINAL_B}니까`,
      `${FINAL_B}니다와`,
      "고",
      "지",
      "지만",
      "거나",
      "는데",
      "면",
      "니",
      "며",
      "면서",
      "도록",
      "게",
      FINAL_N,
      FINAL_L,
      "는",
      "던",
      "기",
      FINAL_M,
      `${FINAL_M}으로`,
      "겠다",
      "겠고",
      "겠지만",
      "겠습니다",
      "겠습니까",
      "시다",
      "시고",
      "시면",
      "신다",
      "십니다",
      "십니까",
      "셨다",
      "셨습니다",
      "더라",
      "더니",
      `${FINAL_N}다고`,
      `${FINAL_N}다는`,
      `${FINAL_N}다면`,
      "세요", "십시오", "신", "셔서", "셨어요", "실",
      "려고", "려면", "러", "니까", "므로", "면서도",
      `${FINAL_L}지`, `${FINAL_L}지는`, `${FINAL_L}지를`, `${FINAL_L}지도`,
      `${FINAL_L}까`, `${FINAL_L}까요`, `${FINAL_L}수록`, `${FINAL_L}지라도`,
      `${FINAL_L}게`, `${FINAL_L}게요`, `${FINAL_L}래`, `${FINAL_L}래요`,
    ],
  },
  fused: ["", "요", "서", "서도", "서는", "도", "야", "야만", "야지", "야지요", "라", "다가"],
  past: [
    "다",
    "어요",
    "습니다",
    "습니까",
    "고",
    "지만",
    "는데",
    "으면",
    "으니",
    "으며",
    "던",
    "다고",
    "다는",
    "다면",
    "을", "을지", "을까", "을까요", "을지도", "는지", "는지는", "는지를",
    "더라도", "거나", "기", "음", "는데도", "네요", "나요", "죠", "으니까",
    "더니", "겠지", "겠다", "겠습니다", "으므로", "으면서",
  ],
  afterda: ["", "가", "가도", "가는", "가면", "시피"],
  auxiliary: {
    state: ["지다", "지고", "지면", "지며", "졌다", "졌습니다"],
    active: ["두다", "두고", "두면", "둔다", "놓다", "놓고", "놓으면", "놓는다"],
    passive: ["있다", "있고", "있으면", "있으며", "있습니다", "있는", "있던"],
  },
};

const benefactiveForms = [...buildForms({ lemma: "주다", pos: "verb" }, false).keys()];

/**
 * @param {ReadonlyArray<Source>} sources
 * @returns {{
 *   id: "expressions",
 *   catalog: ReadonlyArray<{id: string, kind: "literal", expressions: ReadonlyArray<string>}>,
 *   rules: ReadonlyArray<ExpressionRule>,
 *   warnings: ReadonlyArray<ExpressionWarning>,
 *   summary: {total: number, shown: number, omitted: number}
 * }}
 */
export function scanExpressions(sources) {
  return scanExpressionRules(sources, rules);
}

/** @returns {void} */
export function selfTestExpressionRules() {
  /** @type {InternalRule} */
  const definition = {
    kind: "literal",
    mode: "lemma",
    id: "ko.test-adjective",
    terms: [{ lemma: "차다", pos: "adjective" }],
    expressions: ["차"],
    message: "표제어 자료 검사용 규칙입니다.",
    queries: ["활용형을 찾았습니까?"],
    negatives: ["검사 전"],
    positives: ["검사 후"],
  };
  const warning = scanExpressionRules([{ id: "temporary", text: "찹니다." }], [definition])
    .warnings[0];
  if (
    warning?.ruleId !== "ko.test-adjective" ||
    warning.expression !== "차" ||
    warning.startUtf16 !== 1 ||
    warning.endUtf16 !== 2
  ) {
    throw new Error("self-test:expression-rules");
  }

  /** @type {InternalRule} */
  const verb = {
    ...definition,
    mode: "word",
    id: "ko.test-verb",
    terms: [{ lemma: "고르다", pos: "verb", conjugation: "reu" }],
    expressions: ["고르다"],
  };
  const sample = ["골랐다", "고르기는", "고르렀다"];
  const selected = scanExpressionRules(sample.map((text) => ({ id: text, text })), [verb]).warnings;
  if (selected.length !== 2 || selected[0].sourceId !== sample[0] || selected[1].sourceId !== sample[1]) {
    throw new Error("self-test:expression-rules");
  }

  try {
    scanExpressionRules([], [
      {
        ...definition,
        terms: [/** @type {Term} */ (/** @type {unknown} */ ({ lemma: "차다", pos: "noun" }))],
      },
    ]);
  } catch (error) {
    if (error instanceof Error && error.message === "rules:invalid-expression-rule") {
      return;
    }
  }
  throw new Error("self-test:expression-rules");
}

/**
 * @param {ReadonlyArray<Source>} sources
 * @param {ReadonlyArray<InternalRule>} definitions
 * @returns {ReturnType<typeof scanExpressions>}
 */
function scanExpressionRules(sources, definitions) {
  validateRules(definitions);
  const { literal, token } = buildExpressionIndex(definitions);
  const matchedRules = definitions.map(() => false);
  const warnings = [];
  let total = 0;

  for (const source of sources) {
    if (!source.text.isWellFormed()) {
      throw new Error("rules:invalid-source");
    }
    const remaining = MAX_WARNINGS - warnings.length;
    const result = scanSource(source, definitions, literal, token, remaining);
    for (const warning of result.warnings) {
      warnings.push(warning);
    }
    total += result.found;
    for (const ruleIndex of result.matchedRuleIndexes) {
      matchedRules[ruleIndex] = true;
    }
  }

  return {
    id: "expressions",
    catalog: definitions.map((rule) => ({
      id: rule.id,
      kind: rule.kind,
      expressions: rule.expressions,
    })),
    rules: definitions.filter((rule, index) => matchedRules[index]).map(makePublicRule),
    warnings,
    summary: {
      total,
      shown: warnings.length,
      omitted: total - warnings.length,
    },
  };
}

/**
 * @param {ReadonlyArray<InternalRule>} definitions
 * @returns {void}
 */
function validateRules(definitions) {
  const ids = new Set();
  const lemmas = new Set();
  for (const rule of definitions) {
    if (
      rule.kind !== "literal" ||
      !["literal", "lemma", "phrase", "noun", "word", "particle", "hangul-start", "table-position"].includes(rule.mode) ||
      (rule.numbered !== undefined && (rule.mode !== "noun" || typeof rule.numbered !== "boolean")) ||
      !/^ko\.[a-z0-9-]+$/u.test(rule.id) ||
      ids.has(rule.id) ||
      !isNonEmptyText(rule.message) ||
      !hasLowercaseKeys(rule)
    ) {
      throw new Error("rules:invalid-expression-rule");
    }
    ids.add(rule.id);
    validateTextList(rule.expressions, true);
    validateTextList(rule.queries, false);
    validateTextList(rule.negatives, false);
    validateTextList(rule.positives, false);
    validateTerms(rule, lemmas);
  }

  validateEndings(endings);
}

/**
 * @param {InternalRule} rule
 * @param {Set<string>} lemmas
 * @returns {void}
 */
function validateTerms(rule, lemmas) {
  if (["literal", "particle", "hangul-start", "table-position"].includes(rule.mode) ||
      (["noun", "word"].includes(rule.mode) && rule.terms === undefined)) {
    if (rule.terms !== undefined || rule.prefix !== undefined) {
      throw new Error("rules:invalid-expression-rule");
    }
    return;
  }

  const { prefix } = rule;
  if (
    !Array.isArray(rule.terms) ||
    rule.terms.length === 0 ||
    (rule.mode === "phrase" &&
      (prefix === undefined || !isNonEmptyText(prefix) ||
        /[\r\n]/u.test(prefix) ||
        !rule.expressions.some((expression) => expression.startsWith(prefix)))) ||
    (rule.mode !== "phrase" && rule.prefix !== undefined)
  ) {
    throw new Error("rules:invalid-expression-rule");
  }

  for (const term of rule.terms) {
    const stem = term.lemma.slice(0, -1);
    if (
      !hasLowercaseKeys(term) ||
      !term.lemma.endsWith("다") ||
      stem.length === 0 ||
      ![...stem].every((character) => isMorphologyTokenCodePoint(character.codePointAt(0))) ||
      !["adjective", "verb"].includes(term.pos) ||
      (term.bare !== undefined && term.bare !== false) ||
      (term.conjugation !== undefined &&
        (term.conjugation !== "reu" || !term.lemma.endsWith("르다"))) ||
      (term.aux !== undefined && !["active", "passive", "state"].includes(term.aux)) ||
      lemmas.has(term.lemma)
    ) {
      throw new Error("rules:invalid-expression-rule");
    }
    lemmas.add(term.lemma);
  }
}

/**
 * @param {object} value
 * @returns {void}
 */
function validateEndings(value) {
  if (!hasLowercaseKeys(value)) {
    throw new Error("rules:invalid-expression-rule");
  }
  for (const item of Object.values(value)) {
    if (Array.isArray(item)) {
      const unique = new Set();
      if (item.length === 0) {
        throw new Error("rules:invalid-expression-rule");
      }
      for (const ending of item) {
        if (typeof ending !== "string" || !ending.isWellFormed() || unique.has(ending)) {
          throw new Error("rules:invalid-expression-rule");
        }
        unique.add(ending);
      }
    } else if (typeof item === "object" && item !== null) {
      validateEndings(item);
    } else {
      throw new Error("rules:invalid-expression-rule");
    }
  }
}

/**
 * @param {object} value
 * @returns {boolean}
 */
function hasLowercaseKeys(value) {
  return Object.keys(value).every((key) => /^[a-z]+$/u.test(key));
}

/**
 * @param {InternalRule} rule
 * @returns {ExpressionRule}
 */
function makePublicRule(rule) {
  return {
    kind: rule.kind,
    id: rule.id,
    expressions: rule.expressions,
    message: rule.message,
    queries: rule.queries,
    negatives: rule.negatives,
    positives: rule.positives,
  };
}

/**
 * @param {ReadonlyArray<string>} values
 * @param {boolean} expression
 * @returns {void}
 */
function validateTextList(values, expression) {
  if (values.length === 0) {
    throw new Error("rules:invalid-expression-rule");
  }
  const unique = new Set();
  for (const value of values) {
    if (
      !isNonEmptyText(value) ||
      unique.has(value) ||
      (expression && (value.length > MAX_QUOTE_UTF16 || /[\r\n]/u.test(value)))
    ) {
      throw new Error("rules:invalid-expression-rule");
    }
    unique.add(value);
  }
}

/**
 * @param {string} value
 * @returns {boolean}
 */
function isNonEmptyText(value) {
  return value.trim().length > 0 && value.isWellFormed();
}

/**
 * @param {ReadonlyArray<InternalRule>} definitions
 * @returns {{
 *   literal: ReadonlyMap<string, ReadonlyArray<ExpressionDescriptor>>,
 *   token: ReadonlyMap<string, ReadonlyArray<TermDescriptor>>
 * }}
 */
function buildExpressionIndex(definitions) {
  /** @type {Map<string, Array<ExpressionDescriptor>>} */
  const literal = new Map();
  /** @type {Map<string, Array<TermDescriptor>>} */
  const token = new Map();
  let order = 0;
  for (const [index, rule] of definitions.entries()) {
    /** @type {Array<LabelDescriptor>} */
    const labels = [];
    for (const expression of rule.expressions) {
      const surface = expression.normalize("NFD");
      labels.push({ order, surface, expression });
      if (rule.mode !== "lemma" && rule.mode !== "phrase" && !(rule.mode === "word" && rule.terms)) {
        const firstUnit = surface[0];
        const descriptors = literal.get(firstUnit) ?? [];
        descriptors.push({ rule: index, order, surface, expression, mode: rule.mode, numbered: rule.numbered });
        literal.set(firstUnit, descriptors);
      }
      order += 1;
    }

    for (const term of rule.terms ?? []) {
      const stem = term.lemma.slice(0, -1).normalize("NFD");
      const bare = labels.some((label) => label.surface === stem);
      for (const [surface, length] of buildForms(term, bare, benefactiveForms)) {
        if (term.bare === false && surface === stem) continue;
        const descriptor = makeTermDescriptor(rule, index, surface, length, labels);
        addTermDescriptor(token, surface, descriptor);
      }
    }
  }
  return { literal, token };
}

/**
 * @param {Term} term
 * @param {boolean} bare
 * @param {ReadonlyArray<string>} [auxiliaryForms]
 * @returns {ReadonlyMap<string, number>}
 */
function buildForms(term, bare, auxiliaryForms = []) {
  const forms = new Map();
  const stem = term.lemma.slice(0, -1).normalize("NFD");
  const liquid = stem.endsWith(FINAL_L);
  const shape = hasFinalConsonant(stem) && !liquid ? "consonant" : "vowel";
  const suffixes = endings[term.pos][shape];
  for (const ending of term.pos === "verb" ? [...suffixes, ...endings.verb.common] : suffixes) {
    const suffix = ending.normalize("NFD");
    let base = stem;
    let tail = suffix;
    if (liquid) {
      if (suffix.startsWith(FINAL_L)) {
        tail = suffix.slice(1);
      } else if (suffix.startsWith(FINAL_M)) {
        base = stem.slice(0, -1);
        tail = FINAL_LM + suffix.slice(1);
      } else if (/^[ᄂᄉᆫᆸ]/u.test(suffix)) {
        base = stem.slice(0, -1);
      }
    }
    forms.set(base + tail, base.length);
  }
  if (bare) {
    forms.set(stem, stem.length);
  }
  addForms(forms, term.lemma.normalize("NFD"), endings.afterda);

  for (const fused of makeFusedStems(stem, term.conjugation)) {
    addForms(forms, fused, endings.fused);
    if (term.pos === "verb") {
      addForms(forms, fused, auxiliaryForms);
    }
    if (term.aux !== undefined) {
      addForms(forms, fused, endings.auxiliary[term.aux]);
    }
    addForms(forms, addFinalConsonant(fused, FINAL_SS), endings.past);
  }
  return forms;
}

/**
 * @param {Map<string, number>} forms
 * @param {string} surface
 * @param {ReadonlyArray<string>} values
 * @returns {void}
 */
function addForms(forms, surface, values) {
  for (const ending of values) {
    const value = `${surface}${ending.normalize("NFD")}`;
    forms.set(value, Math.max(forms.get(value) ?? 0, surface.length));
  }
}

/**
 * @param {string} stem
 * @param {Term["conjugation"]} conjugation
 * @returns {string[]}
 */
function makeFusedStems(stem, conjugation) {
  const vowel = findLastVowel(stem);
  if (vowel === null) {
    return [];
  }
  const full = stem + (brightVowels.has(vowel) ? "아" : "어").normalize("NFD");
  if (hasFinalConsonant(stem)) {
    return [full];
  }
  const prefix = stem.slice(0, -2);
  if (stem.endsWith("하".normalize("NFD"))) {
    return [stem + "여".normalize("NFD"), prefix + "해".normalize("NFD")];
  }
  if (vowel === "\u1173") {
    const medial = brightVowels.has(findLastVowel(prefix) ?? "") ? "\u1161" : "\u1165";
    const changed = conjugation === "reu" ? prefix + FINAL_L : prefix;
    return [changed + stem.at(-2) + medial];
  }
  if (vowel === "\u1161" || vowel === "\u1165") {
    return [stem];
  }
  const contraction = contractedVowels.get(vowel);
  return contraction ? [full, stem.slice(0, -1) + contraction] : [full];
}

/**
 * @param {string} stem
 * @returns {string | null}
 */
function findLastVowel(stem) {
  for (let index = stem.length - 1; index >= 0; index -= 1) {
    const codePoint = stem.codePointAt(index);
    if (codePoint !== undefined && codePoint >= 0x1161 && codePoint <= 0x1175) {
      return stem[index];
    }
  }
  return null;
}

/**
 * @param {string} stem
 * @returns {boolean}
 */
function hasFinalConsonant(stem) {
  const codePoint = stem.codePointAt(stem.length - 1);
  return codePoint !== undefined && codePoint >= 0x11a8 && codePoint <= 0x11c2;
}

/**
 * @param {string} surface
 * @param {string} consonant
 * @returns {string}
 */
function addFinalConsonant(surface, consonant) {
  return `${surface}${consonant}`;
}

/**
 * @param {InternalRule} rule
 * @param {number} index
 * @param {string} surface
 * @param {number} length
 * @param {ReadonlyArray<LabelDescriptor>} labels
 * @returns {TermDescriptor}
 */
function makeTermDescriptor(rule, index, surface, length, labels) {
  let expression = labels[0].expression;
  let order = labels[0].order;
  let matched = 0;
  for (const label of labels) {
    if (surface.startsWith(label.surface) && label.surface.length > matched) {
      expression = label.expression;
      order = label.order;
      matched = label.surface.length;
    }
  }
  return {
    rule: index,
    order,
    expression,
    length: matched === 0 ? length : matched,
    prefix: (rule.prefix ?? "").normalize("NFD"),
    bounded: rule.mode === "word" || rule.mode === "noun",
  };
}

/**
 * @param {Map<string, Array<TermDescriptor>>} token
 * @param {string} surface
 * @param {TermDescriptor} descriptor
 * @returns {void}
 */
function addTermDescriptor(token, surface, descriptor) {
  const descriptors = token.get(surface) ?? [];
  const current = descriptors.findIndex((candidate) => candidate.rule === descriptor.rule);
  if (current === -1) {
    descriptors.push(descriptor);
  } else if (descriptors[current].length < descriptor.length) {
    descriptors[current] = descriptor;
  }
  token.set(surface, descriptors);
}

/**
 * @param {boolean} closed
 * @param {boolean} liquid
 * @returns {Set<string>}
 */
function makeParticleSuffixes(closed, liquid) {
  const direction = closed && !liquid ? "으로" : "로";
  const tails = new Set([
    "", "도", "만", "의", "께서", "밖에", "마저", "조차", "뿐", "하고", "엔", "에선", "에겐",
    ...(closed
      ? ["은", "이", "을", "과", "이나", "이나마", "이든", "이든지", "이랑", "이라도", "이며", "이란", "이라는"]
      : ["는", "가", "를", "와", "나", "나마", "든", "든지", "랑", "라도", "며", "란", "라는"]),
    "이다", "입니다", "인", "일", "이면", "이고", "인지", "이라면", "이며", "이었다", "이었고",
    "이지만", "이므로", "이어도", "이어서", "일지", "일지라도", "임", "임을", "임에도",
    ...(closed ? ["이에요"] : ["다", "였다", "였고", "예요", "라면"]),
  ]);
  for (const location of ["에", "에서", "에게", "에게서", "한테", "한테서", "께", direction]) {
    for (const limit of ["", "부터", "까지"]) {
      const base = location + limit;
      for (const focus of ["", "는", "도", "만", "의", "만은", "만도"]) {
        tails.add(base + focus);
      }
    }
  }
  for (const base of ["부터", "까지", "보다", "처럼", "만큼", "마다", "대로", "조차", "마저",
    closed ? "과" : "와", closed ? "이랑" : "랑", direction + "서", direction + "써"]) {
    const final = hasFinalConsonant(base.normalize("NFD"));
    for (const focus of ["", "도", "만", "의", final ? "은" : "는", final ? "이" : "가",
      final ? "을" : "를", final ? "이라도" : "라도"]) {
      tails.add(base + focus);
    }
  }
  for (const focus of ["은", "이", "을", "도", "으로", "으로는", "으로도", "이라도"]) {
    tails.add("만" + focus);
  }
  return new Set([...tails].map((tail) => tail.normalize("NFD")));
}

const particles = {
  vowel: makeParticleSuffixes(false, false),
  final: makeParticleSuffixes(true, false),
  liquid: makeParticleSuffixes(true, true),
};
const pluralMarker = "들".normalize("NFD");
const maxParticleLength = pluralMarker.length +
  Math.max(...Object.values(particles).flatMap((suffixes) => [...suffixes].map((s) => s.length)));

/** @param {string} base */
function particlesAfter(base) {
  if (base.endsWith(FINAL_L)) return particles.liquid;
  return hasFinalConsonant(base) ? particles.final : particles.vowel;
}

/**
 * @param {string} suffix
 * @param {ReadonlySet<string>} suffixes
 * @returns {boolean}
 */
function matchesNounSuffix(suffix, suffixes) {
  if (suffix.startsWith(pluralMarker)) {
    return particles.liquid.has(suffix.slice(pluralMarker.length));
  }
  return suffixes.has(suffix);
}

const adjacentTablePosition = new RegExp(`^\\p{Nd}+(?:${"행".normalize("NFD")}|${"열".normalize("NFD")})`, "u");

const reduceForms = buildForms(reduceTerm, false, benefactiveForms);
const abilityPredicateForms = new Set([
  ...buildForms({ lemma: "알다", pos: "verb" }, false, benefactiveForms).keys(),
  ...buildForms({ lemma: "모르다", pos: "verb", conjugation: "reu" }, false, benefactiveForms).keys(),
]);
const abilityAdverbs = ["잘", "제대로", "전혀"].map((word) => word.normalize("NFD")).join("|");
const followingAbilityPredicate = new RegExp(`^[ \\t]+(?:(?:${abilityAdverbs})[ \\t]+)?(\\p{Script=Hangul}+)`, "u");
const dependentLineParticles = new Set(["", "을", "은", "도", "만", "조차", "마저", "까지", "로"]
  .map((particle) => particle.normalize("NFD")));
const lineModifiers = new Set([
  "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "몇", "여러", "한두", "두세",
  "서너", "각", "매", "첫", "마지막", "다음", "이전",
].map((word) => word.normalize("NFD")));
const ordinalEnding = "번째".normalize("NFD");

/**
 * @param {string} nfd
 * @param {number} start
 * @param {number} stop
 * @param {string} suffix
 */
function isLineHomograph(nfd, start, stop, suffix) {
  const reduction = reduceForms.has(nfd.slice(start, stop));
  if (!reduction) {
    if (!dependentLineParticles.has(suffix)) return false;
    const predicate = followingAbilityPredicate.exec(nfd.slice(stop));
    if (predicate === null || !abilityPredicateForms.has(predicate[1])) return false;
  }

  let modifierEnd = start;
  while (modifierEnd > 0 && /[ \t]/u.test(nfd[modifierEnd - 1])) modifierEnd -= 1;
  let modifierStart = modifierEnd;
  while (modifierStart > 0 && isWordCharacter(nfd[modifierStart - 1])) modifierStart -= 1;
  const modifier = nfd.slice(modifierStart, modifierEnd);
  if (lineModifiers.has(modifier) || /\p{Nd}$/u.test(modifier) || modifier.endsWith(ordinalEnding)) return false;

  return reduction || (modifierEnd < start &&
    (modifier.endsWith(FINAL_L) || (suffix === "" && modifier.endsWith(FINAL_N))));
}

/**
 * @param {string} nfd
 * @param {number} start
 */
function followsColumnLabel(nfd, start) {
  const label = /[A-Za-z]{1,3}$/u.exec(nfd.slice(Math.max(0, start - 3), start));
  return label !== null && !isWordCharacter(characterAt(nfd, start - label[0].length - 1));
}

/**
 * @param {string} nfd
 * @param {number} start
 * @param {ExpressionDescriptor} descriptor
 * @returns {boolean}
 */
function matchesWordBoundary(nfd, start, descriptor) {
  if (descriptor.mode === "literal") return true;
  const previous = characterAt(nfd, start - 1);
  if (descriptor.mode === "hangul-start") {
    return !isMorphologyTokenCodePoint(previous.codePointAt(0));
  }
  const tablePosition = descriptor.mode === "table-position";
  const followsNumber = (descriptor.numbered || tablePosition) && /\p{Nd}/u.test(previous);
  if (descriptor.mode !== "particle" && isWordCharacter(previous) && !followsNumber &&
      !(tablePosition && descriptor.expression === "열" && followsColumnLabel(nfd, start))) return false;

  const end = start + descriptor.surface.length;
  let stop = end;
  while (stop < nfd.length && isMorphologyTokenCodePoint(nfd.charCodeAt(stop))) {
    if (stop - end >= maxParticleLength) return false;
    stop += 1;
  }
  if (isWordCharacter(characterAt(nfd, stop)) &&
      !(tablePosition && adjacentTablePosition.test(nfd.slice(stop)))) return false;
  const suffix = nfd.slice(end, stop);
  if (descriptor.expression === "줄" && isLineHomograph(nfd, start, stop, suffix)) return false;
  if (descriptor.mode === "word") return suffix.length === 0;
  const suffixes = particlesAfter(descriptor.surface);
  return descriptor.mode === "noun" || tablePosition
    ? matchesNounSuffix(suffix, suffixes)
    : suffixes.has(suffix);
}

/**
 * @param {string} text
 * @param {number} offset
 * @returns {string}
 */
function characterAt(text, offset) {
  const start = isLowSurrogate(text.charCodeAt(offset)) ? offset - 1 : offset;
  const point = text.codePointAt(start);
  return point === undefined ? "" : String.fromCodePoint(point);
}

/** @param {string} character */
function isWordCharacter(character) {
  return /[\p{L}\p{M}\p{N}_]/u.test(character);
}

/**
 * @param {string} text
 * @param {ReadonlyMap<string, ReadonlyArray<ExpressionDescriptor>>} literal
 * @param {ReadonlyMap<string, ReadonlyArray<TermDescriptor>>} token
 * @returns {ReadonlyArray<ExpressionMatch>}
 */
function collectMatches(text, literal, token) {
  /** @type {Array<ExpressionMatch>} */
  const matches = [];
  const mapping = buildNfdMapping(text);
  for (let offset = 0; offset < mapping.nfdText.length; offset += 1) {
    const descriptors = literal.get(mapping.nfdText[offset]);
    if (descriptors === undefined) {
      continue;
    }
    for (const descriptor of descriptors) {
      if (!mapping.nfdText.startsWith(descriptor.surface, offset) ||
          !matchesWordBoundary(mapping.nfdText, offset, descriptor)) {
        continue;
      }
      const range = mapOriginalRange(mapping, offset, offset + descriptor.surface.length);
      if (range !== null) {
        matches.push({
          rule: descriptor.rule,
          order: descriptor.order,
          expression: descriptor.expression,
          start: range.start,
          end: range.end,
        });
      }
    }
  }
  collectTermMatches(text, mapping, token, matches);
  return matches.toSorted(
    (left, right) =>
      left.start - right.start ||
      left.order - right.order ||
      left.end - right.end,
  );
}

/**
 * @param {string} surface
 * @param {ReadonlyMap<string, ReadonlyArray<TermDescriptor>>} token
 * @returns {ReadonlyArray<TermDescriptor>}
 */
function tokenWithParticles(surface, token) {
  const exact = token.get(surface) ?? [];
  let attached;
  for (let end = Math.max(1, surface.length - maxParticleLength); end < surface.length; end++) {
    const final = surface[end - 1];
    const gi = end >= 2 && surface.startsWith("\u1100\u1175", end - 2);
    if (!gi && final !== FINAL_M && final !== FINAL_LM) continue;
    const suffixes = gi ? particles.vowel : particles.final;
    if (!matchesNounSuffix(surface.slice(end), suffixes)) continue;
    for (const candidate of token.get(surface.slice(0, end)) ?? []) {
      attached ??= [...exact];
      if (!attached.some((item) => item.rule === candidate.rule)) attached.push(candidate);
    }
  }
  return attached ?? exact;
}

/**
 * @param {string} text
 * @param {NfdMapping} mapping
 * @param {ReadonlyMap<string, ReadonlyArray<TermDescriptor>>} token
 * @param {Array<ExpressionMatch>} matches
 * @returns {void}
 */
function collectTermMatches(text, mapping, token, matches) {
  for (let tokenStart = 0; tokenStart < text.length; ) {
    const codePoint = text.codePointAt(tokenStart) ?? 0;
    if (!isMorphologyTokenCodePoint(codePoint)) {
      tokenStart += codePoint > 0xffff ? 2 : 1;
      continue;
    }

    let tokenEnd = tokenStart;
    while (tokenEnd < text.length) {
      const tokenCodePoint = text.codePointAt(tokenEnd) ?? 0;
      if (!isMorphologyTokenCodePoint(tokenCodePoint)) {
        break;
      }
      tokenEnd += tokenCodePoint > 0xffff ? 2 : 1;
    }

    const surface = text.slice(tokenStart, tokenEnd).normalize("NFD");
    const descriptors = tokenWithParticles(surface, token);
    const source = findCodePointIndex(mapping.originalStarts, tokenStart);
    const offset = mapping.nfdStarts[source];
    for (const descriptor of descriptors) {
      if (descriptor.bounded && (isWordCharacter(characterAt(text, tokenStart - 1)) ||
          isWordCharacter(characterAt(text, tokenEnd)))) {
        continue;
      }
      const start = offset - descriptor.prefix.length;
      if (start < 0 || !mapping.nfdText.startsWith(descriptor.prefix, start)) {
        continue;
      }
      const range = mapOriginalRange(mapping, start, offset + descriptor.length);
      if (range !== null) {
        matches.push({
          rule: descriptor.rule,
          order: descriptor.order,
          expression: descriptor.expression,
          start: range.start,
          end: range.end,
        });
      }
    }
    tokenStart = tokenEnd;
  }
}

/**
 * @param {number | undefined} codePoint
 * @returns {boolean}
 */
function isMorphologyTokenCodePoint(codePoint) {
  return (
    codePoint !== undefined &&
    ((codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
      (codePoint >= 0x1100 && codePoint <= 0x11ff) ||
      (codePoint >= 0xa960 && codePoint <= 0xa97f) ||
      (codePoint >= 0xd7b0 && codePoint <= 0xd7ff))
  );
}

/**
 * @param {string} text
 * @returns {NfdMapping}
 */
function buildNfdMapping(text) {
  /** @type {Array<number>} */
  const originalStarts = [];
  /** @type {Array<number>} */
  const nfdStarts = [];
  /** @type {Array<string>} */
  const parts = [];
  let nfdLength = 0;
  for (let offset = 0; offset < text.length; ) {
    const codePoint = text.codePointAt(offset) ?? 0;
    const unitLength = codePoint > 0xffff ? 2 : 1;
    const decomposed = text.slice(offset, offset + unitLength).normalize("NFD");
    originalStarts.push(offset);
    nfdStarts.push(nfdLength);
    parts.push(decomposed);
    nfdLength += decomposed.length;
    offset += unitLength;
  }
  originalStarts.push(text.length);
  nfdStarts.push(nfdLength);
  return { nfdText: parts.join(""), originalStarts, nfdStarts };
}

/**
 * @param {NfdMapping} mapping
 * @param {number} nfdStart
 * @param {number} nfdEnd
 * @returns {null | {start: number, end: number}}
 */
function mapOriginalRange(mapping, nfdStart, nfdEnd) {
  const startIndex = findCodePointIndex(mapping.nfdStarts, nfdStart);
  if (mapping.nfdStarts[startIndex] !== nfdStart) {
    return null;
  }
  const lastIndex = findCodePointIndex(mapping.nfdStarts, nfdEnd - 1);
  return {
    start: mapping.originalStarts[startIndex],
    end: mapping.originalStarts[lastIndex + 1],
  };
}

/**
 * @param {ReadonlyArray<number>} nfdStarts
 * @param {number} target
 * @returns {number}
 */
function findCodePointIndex(nfdStarts, target) {
  let lower = 0;
  let upper = nfdStarts.length - 1;
  while (lower < upper) {
    const middle = Math.ceil((lower + upper) / 2);
    if (nfdStarts[middle] <= target) {
      lower = middle;
    } else {
      upper = middle - 1;
    }
  }
  return lower;
}

/**
 * @param {Source} source
 * @param {ReadonlyArray<InternalRule>} definitions
 * @param {ReadonlyMap<string, ReadonlyArray<ExpressionDescriptor>>} literal
 * @param {ReadonlyMap<string, ReadonlyArray<TermDescriptor>>} token
 * @param {number} limit
 */
function scanSource(source, definitions, literal, token, limit) {
  const warnings = [];
  const matches = collectMatches(source.text, literal, token);
  const matchedRuleIndexes = new Set();
  let line = 1;
  let lineStart = 0;
  let lineEnd = findLineEnd(source.text, 0);
  let cursor = 0;

  for (let offset = 0; offset < source.text.length; offset += 1) {
    while (cursor < matches.length && matches[cursor].start === offset) {
      const match = matches[cursor];
      cursor += 1;
      matchedRuleIndexes.add(match.rule);
      if (warnings.length < limit) {
        warnings.push({
          ruleId: definitions[match.rule].id,
          expression: match.expression,
          sourceId: source.id,
          line,
          startUtf16: offset - lineStart + 1,
          endUtf16: match.end - lineStart + 1,
          quote: makeQuote(source.text, lineStart, lineEnd, offset, match.end - offset),
        });
      }
    }

    const unit = source.text.charCodeAt(offset);
    const previousUnit = offset === 0 ? -1 : source.text.charCodeAt(offset - 1);
    if (unit === 13) {
      const nextOffset = source.text.charCodeAt(offset + 1) === 10 ? offset + 2 : offset + 1;
      line += 1;
      lineStart = nextOffset;
      lineEnd = findLineEnd(source.text, nextOffset);
    } else if (unit === 10 && previousUnit !== 13) {
      line += 1;
      lineStart = offset + 1;
      lineEnd = findLineEnd(source.text, offset + 1);
    }
  }

  return { found: matches.length, matchedRuleIndexes, warnings };
}

/**
 * @param {string} text
 * @param {number} start
 * @returns {number}
 */
function findLineEnd(text, start) {
  for (let offset = start; offset < text.length; offset += 1) {
    const unit = text.charCodeAt(offset);
    if (unit === 10 || unit === 13) {
      return offset;
    }
  }
  return text.length;
}

/**
 * @param {string} text
 * @param {number} lineStart
 * @param {number} lineEnd
 * @param {number} matchStart
 * @param {number} matchLength
 * @returns {string}
 */
function makeQuote(text, lineStart, lineEnd, matchStart, matchLength) {
  if (lineEnd - lineStart <= MAX_QUOTE_UTF16) {
    return text.slice(lineStart, lineEnd);
  }
  const remaining = MAX_QUOTE_UTF16 - matchLength;
  const preferredStart = matchStart - Math.floor(remaining / 2);
  let start = Math.max(lineStart, Math.min(preferredStart, lineEnd - MAX_QUOTE_UTF16));
  let end = start + MAX_QUOTE_UTF16;
  if (isLowSurrogate(text.charCodeAt(start)) && isHighSurrogate(text.charCodeAt(start - 1))) {
    start += 1;
  }
  if (isHighSurrogate(text.charCodeAt(end - 1)) && isLowSurrogate(text.charCodeAt(end))) {
    end -= 1;
  }
  return text.slice(start, end);
}

/**
 * @param {number} unit
 * @returns {boolean}
 */
function isHighSurrogate(unit) {
  return unit >= 0xd800 && unit <= 0xdbff;
}

/**
 * @param {number} unit
 * @returns {boolean}
 */
function isLowSurrogate(unit) {
  return unit >= 0xdc00 && unit <= 0xdfff;
}
