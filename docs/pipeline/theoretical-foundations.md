# NightmAIre Pipeline v1 — Theoretical Foundations & Design Rationale

**작성일:** 2026-12-15  
**문서 성격:** 연구팀 내부 설계 근거 및 논문 System Design 작성용 living document  
**코드 검토 기준:** [main @ b7a3bb6](https://github.com/sieunkim99/nightmAIre/tree/b7a3bb6c041ab1b04270bf2d8a38f7fe94bbceb6)  
**관련 문서:** [개발 결정 기록](../../dev.md) · [README](../../README.md)  
**범위:** 7일 가정 연구용 참여자 앱과 현재 v1 생성 파이프라인. 기존 일회성 pilot 엔진은 비교 대상으로만 다룬다.

> **핵심:** NightmAIre는 아이와 부모의 일상적 AI 사용 경험 및 우려를 출발점으로, 기존 청소년 AI 위험 분류에 연결되는 여러 조건부 미래를 탐색하고, 참여자가 선택한 미래를 허구의 꿈으로 구체화하는 participatory research probe이다. 위험을 예측하거나 진단하는 도구가 아니며, 생성된 인과관계는 검증된 발달적 사실이 아니다.

이 문서는 세 층위를 구별한다.

- **직접 근거 (Direct methodological basis):** 현재 구현이 직접 차용한 분류표와 방법론 — YAIR 및 Futures Wheel 기반 agent-supported foresight.
- **이론적 설계 근거 (Theoretical rationale):** 기존 HCI·발달심리학·위험 인식·참여 연구에서 가져온 설명 틀. 아래 문헌은 이번 정리에서 추가로 연결한 근거이며, 모두가 최초 구현 시 이미 검토되었다고 주장하지 않는다.
- **NightmAIre의 설계 가설 (Design hypothesis):** 우려 우선순위, 미래 후보 선택, 악몽 표현, 되감기 등이 성찰에 기여할 수 있다는 연구팀의 설계 판단. 효과는 실증 연구에서 평가해야 한다.

## 목차

1. [연구 목적과 연구 방법적 위치](#1-연구-목적과-연구-방법적-위치)
2. [전체 구조와 설계 원리](#2-전체-구조와-설계-원리)
3. [Participant Input](#3-participant-input--everyday-ai-use-and-concern)
4. [Risk Mapper](#4-risk-mapper--contextual-understanding-and-yair-mapping)
5. [What-if Controller](#5-what-if-controller--participant-defined-conditions)
6. [Future Architect](#6-future-architect--concern-driven-futures-wheel)
7. [Future Selector](#7-future-selector--participant-led-selection)
8. [Developmental Adaptation](#8-developmental-adaptation)
9. [Dream Director](#9-dream-director--speculative-narrative)
10. [Validator 및 이미지 검토](#10-validator--safety-and-fidelity)
11. [Reflection과 부모–아이 대화](#11-reflection--family-deliberation)
12. [전체 예시](#12-worked-example)
13. [연구 데이터 및 평가 계획](#13-research-data-and-evaluation)
14. [한계와 후속 과제](#14-limitations-and-open-questions)
15. [참고문헌](#15-references)

## 1. 연구 목적과 연구 방법적 위치

### 1.1 연구 목표

NightmAIre는 학습이나 AI companion 같은 특정 영역에 미리 한정하지 않고, 아이가 생활 속에서 AI를 무엇을 위해 사용하고 그 결과를 어떻게 받아들이는지 살펴본다. 예를 들어 친구와의 갈등, 취향 탐색, 놀이, 창작, 감정 정리, 일상적 의사결정까지 포함한다.

| 연구 목적 | 시스템에서 지원하는 활동 | 자료가 의미하는 바 |
| --- | --- | --- |
| G1. 아이의 AI 사용과 부모의 인식 사이의 차이 파악 | 아이·부모의 독립적인 일상 기록 | 각자의 보고와 관찰·추측. 실제 사용 전체를 객관적으로 포착하지는 않음 |
| G2. AI 위험에 대한 인식 차이 파악 | 원래 우려 수집, 각자의 미래 후보 탐색 및 선택 | 개입 전 우려와 개입 중 생성·선택된 미래를 분리하여 분석 |
| G3. AI 사용에 대한 성찰 및 가족의 공동 규칙 탐색 | 꿈 읽기, What if 질문, 되감기 지점, 가족 대화 | 대안과 규칙을 협상하는 과정. 위험 인식·행동 변화는 별도 평가 필요 |

G1/G2는 탐색적 연구 목적, G3는 개입적 설계 목적에 가깝다. 둘을 한 활동에 결합하면 풍부한 자료를 얻을 가능성이 있지만, 개입 자체가 참여자의 다음 날 응답에 영향을 줄 수 있다. 첫 사용 이전과 이후 기록을 구분하고, 반복 노출에 따른 학습·민감화·요구특성(demand characteristics)을 분석해야 한다.

### 1.2 Research through Design와 Technology Probe

Zimmerman, Forlizzi & Evenson [R1]의 Research through Design(RtD)은 디자인 산출물을 통해 불확실한 연구 문제를 구체화하고 그 설계 과정에서 지식을 생산하는 접근이다. Hutchinson et al. [R2]의 technology probe는 일상 맥락에서 자료를 얻고, 기술을 시험하며, 사용자와 연구자가 새로운 가능성을 상상하도록 돕는다.

NightmAIre는 이러한 접근과 맞닿아 있다. 꿈은 정보 제공용 콘텐츠에 그치지 않고, 아이와 부모가 평소 드러내기 어려운 경험·가치·관점 차이를 표현하게 하는 연구 매개물이다. 단, 앱을 만들었다는 사실만으로 RtD 기여가 성립하는 것은 아니다. 실제 사용에서 드러난 긴장, 설계 변경의 이유, 이전 설계로는 얻기 어려웠던 통찰을 체계적으로 기록해야 한다.

### 1.3 위험을 줄이는 교육인가, 위험을 발견하는 연구인가?

두 목적은 구분해야 한다. 사용자가 AI의 위험을 더 크게 느끼도록 만드는 것이 연구 성공의 기준은 아니다. 오히려 자신의 우려를 더 구체적으로 설명하거나, 실제로 일어나기 위한 조건을 따져보거나, AI의 이점과 위험을 함께 고려하거나, 제시된 미래에 근거 있게 동의하지 않는 행동도 의미 있는 성찰일 수 있다.

## 2. 전체 구조와 설계 원리

### 2.1 현재 구현의 데이터 흐름

~~~mermaid
flowchart TD
    A["Participant Input: AI use, benefit, emotion, concern"] --> B["Risk Mapper: contextual understanding + YAIR"]
    A --> W["What-if Controller: optional assumptions"]
    B --> C["Future Architect: first-order consequences"]
    W --> C
    C --> D["Second-order consequences"]
    D --> E["Third-order consequences"]
    E --> F["Classify all consequences"]
    F --> G["Deduplicate risk outcomes"]
    G --> H["Screen up to 3 eligible pathways"]
    H --> I{"Participant selects a future"}
    I -->|Skip| S["No dream"]
    I -->|Select + optional creative ingredient| J["Dream Director: five scenes"]
    J --> K{"Validator: 12 criteria"}
    K -->|Revise same choice| J
    K -->|Reselect| I
    K -->|Block / review limit| S
    K -->|Pass| L["Optional image generation and pixel review"]
    L --> M["Dream delivery and reflection"]
    B -->|No match or safeguard| S
    H -->|No eligible candidate| S
~~~

참여자 화면에서는 10개 질문 및 선택적 사진 질문 이후 What-if 조건을 먼저 고르고 서버에 재료를 보낸다. 서버는 Risk Mapper를 먼저 호출한 뒤, 선택 조건을 Future Architect에 전달한다. 따라서 위 그림의 What-if는 논리상 미래 탐색을 제약하는 별도 입력이며, 화면에서 Risk Mapper 결과를 보여준 후 조건을 선택하는 것은 현재 구현이 아니다.

정상적으로 모든 차수를 진행하는 경우 Risk Mapper 1회 + Future Architect 6회 + Dream Director 1회 + Validator 1회 = 9회 텍스트 LLM 호출이다. 빈 분기 또는 중단 상태에서는 적어지고, 수정 및 그림 검토가 추가되면 늘어난다. [실행 코드](../../server/pipeline/futures.mjs)와 [참여자 작업 제어](../../server/dreamJobs.mjs) 참고.

### 2.2 설계 원리와 근거의 대응

| 설계 원리 | 핵심 근거 | 구현으로의 변환 |
| --- | --- | --- |
| Everyday and situated | Diary methods [R3], technology probes [R2] | 상황·목적·AI 역할·결과·이점을 함께 수집 |
| Concern-driven | Risk-as-feelings [R4], multi-informant 연구 [R5] | 실제 표현된 우려 우선, 우려 주체와 출처 보존 |
| Taxonomy-grounded | YAIR [R6, R7] | 기존 위험 정의에 최대 3개 매핑, no_match 허용 |
| Structured speculation | Futures Wheel [R8], agent-supported foresight [R9] | 직접·연쇄·하위 결과를 차수별 생성 후 분류·중복 통합 |
| Participant-led | Participatory design [R10, R11], child-centred futuring [R12], HAI guidelines [R13] | 가상 조건 설정, 후보 선택, 거부, 창의적 재료 |
| Developmentally sensitive | Piaget [R14], 현대 청소년 발달 연구 [R15], CLT [R16] | 인과·시간·사회 범위, 언어, 표현의 복잡도 조정 |
| Experiential and reflective | Design fiction [R17, R18], narrative transportation [R19], counterfactual thinking [R20] | 익숙한 상황에서 꿈의 규칙으로 변화, 되감기 지점 제공 |
| Child rights and safety | UNICEF [R21], ERIC [R22], LLM evaluator limitations [R23] | 개인정보 최소화, 표현 제한, 검증 및 중단, 사람의 검토 |

## 3. Participant Input — Everyday AI Use and Concern

**구현:** [prompts.mjs](../../server/pipeline/prompts.mjs), [script.js](../../src/webapp/script.js), [WebApp.jsx](../../src/webapp/WebApp.jsx).

### 3.1 왜 일상적 사건 단위로 입력받는가?

Diary methods는 시간과 상황에 가까운 자기보고를 반복적으로 수집하여 일상 경험의 구체성을 보존하는 데 유용하다 [R3]. NightmAIre는 사건 단위의 회고적 기록을 이용하지만, 실시간 무작위 표집이나 객관적 사용 로그를 수집하는 EMA라고 부르지는 않는다.

질문은 위험뿐 아니라 목적, 이점, 기분을 먼저 확인한다. 이는 AI 사용의 복합적 가치와 사용 맥락을 살리기 위한 설계다. 사건을 문제 행동으로 전제하고 시작하면 위험 사례만 과대표집하거나 참여자가 연구자의 기대에 맞게 응답할 가능성이 있다.

| 입력 | 포착하려는 정보 | 예시 질문의 기능 |
| --- | --- | --- |
| Context | AI를 사용한 생활 장면 | 언제/어떤 상황에서 |
| Source | 보고의 출처와 확실성 | 직접 경험, 관찰, 전해 들음, 추측·상상 구별 |
| Purpose | 달성하려는 목표 | 무엇을 하려고 |
| Motivation | 다른 방법 대신 AI를 쓴 이유 | 왜 AI였는가 |
| Interaction | 사람–AI 사이의 행위 | 무엇을 요청하고 AI는 무엇을 했는가 |
| Outcome | AI 응답 이후의 행동 | 실제로 어떻게 활용했는가 |
| Benefit | 인지된 유용성·즐거움·도움 | 어떤 점이 좋았는가 |
| Emotion | 경험과 관련된 감정 | 어떤 기분이었는가 |
| Concern | 직접 표현된 불안·의문·불편 | 무엇이 찝찝하거나 걱정되었는가 |
| Imagination | 참여자가 스스로 상상한 미래 | 이 일이 계속된다면 |

위 항목은 NightmAIre가 정한 수집 프레임이지, 검증된 심리 척도나 기존 연구의 10문항 도구가 아니다. Concern과 Imagination도 구분한다. 상상으로 제시한 나쁜 미래가 반드시 현재 실제로 느끼는 불안은 아니다.

### 3.2 Concern-driven의 이론적 근거와 한계

Loewenstein et al. [R4]의 risk-as-feelings 관점은 위험에 대한 정서적 반응과 분석적 판단이 일치하지 않을 수 있음을 설명한다. 이러한 관점에서 작고 모호한 찝찝함은 이미 정식 위험 용어를 알고 있어야만 표현 가능한 지식이 아니라, 참여자에게 무엇이 중요한지 탐색할 수 있는 단서이다.

NightmAIre는 이 단서를 미래 탐색의 **우선순위**로 사용한다. 다음 네 개념은 분리한다.

| 개념 | 의미 |
| --- | --- |
| Concern | 참여자가 실제로 표현한 걱정·의문 |
| Mapped risk | 기존 분류의 정의와 맥락상 관련되는 잠재 위험 |
| Harm | 이미 발생했다고 보고된 부정적 결과 또는 발생 가능한 손해 |
| Speculative consequence | 가상의 조건 아래 상상한 결과 |

우려가 존재해도 위험이 실제로 발생했다는 뜻은 아니며, 우려가 없다고 해서 안전하다는 뜻도 아니다. 불안의 강도를 위험의 심각도나 발생 가능성으로 환산하지 않는다. 우려를 일부러 키우는 것이 아니라 그것을 어떤 조건에서 실제 문제로 연결할 수 있는지 질문한다.

### 3.3 부모와 아이를 별도의 관점으로 취급하는 이유

부모는 아이가 경험한 장면을 모두 볼 수 없고, 같은 장면에서도 평가 기준이 다를 수 있다. 호주 eSafety의 아이–보호자 조사 [R24]는 디지털 생활에서 보호자의 우려 및 자녀 활동 인지가 실제 자녀 보고와 어긋날 수 있음을 보여주는 관련 사례다. 또한 아동 정신건강 분야의 multi-informant 연구 [R5]에서는 서로 다른 맥락과 정보 접근성이 보고 차이에 기여할 수 있음을 다룬다. 후자는 임상 평가 문헌이며, AI 사용 인식 차이에 그대로 일반화되는 실증 결과는 아니다.

이러한 근거에 따라 현재 참여자가 아이이면 아이의 우려, 부모이면 부모 자신의 우려를 우선한다. 부모의 추측은 아이의 실제 행동이나 감정으로 변환하지 않는다. 보고의 불일치를 어느 한쪽의 오류로 단정하지 않고, 무엇을 관찰했는지, 어떤 위험을 중요하게 보는지, 어떤 정보를 갖고 있는지 함께 탐색한다.

## 4. Risk Mapper — Contextual Understanding and YAIR Mapping

**직접 근거:** Yu et al.의 YAIR [R6] 및 후속 YouthSafe [R7].  
**구현:** [prompts.mjs](../../server/pipeline/prompts.mjs), [futures.mjs](../../server/pipeline/futures.mjs), [policy.mjs](../../server/pipeline/policy.mjs).

### 4.1 YAIR를 사용하는 이유와 정확한 버전

SOUPS 2025의 Youth-Centered GAI Risks (YAIR): A Taxonomy of Generative AI Risks from Empirical Data [R6]는 청소년·생성형 AI 관련 실제 자료를 분석해 6개 상위 범주와 84개 세부 위험을 제안했다. 연구에서 사용된 자료는 청소년 관련 대화 로그 344건, Reddit 논의 30,305건, AI incident report 153건이다. 이는 일반 AI 위험 분류가 충분히 다루지 못하는 정서적 안녕, 행동 및 사회적 발달 등을 포함하는 분류 지식을 제공한다.

후속 YouthSafe [R7] §3.1은 정제된 분류를 **6개 상위, 11개 중위, 91개 세부 유형**으로 명시한다. 같은 절의 각주 2에서 현재 프로젝트가 사용하는 [공개 스프레드시트 원본](https://docs.google.com/spreadsheets/d/e/2PACX-1vQUHPzz_M_zxMRlK6ZtcLFOU6e-6wqBUSn0ozmtYhI1dv6IE3q5WDK_OiqHKAmDaYi1HhQZejeOS19_/pubhtml#gid=0)을 직접 연결하고 있다. 후속 연구의 YAIR-Bench가 실제로 다루는 위험 유형 수(78개)와 taxonomy 전체 유형 수(91개)는 구분한다.

현재 저장소의 [yair.json](../../server/pipeline/data/yair.json)을 직접 확인한 결과는 다음과 같다.

| High-level domain | 저장된 low-level 유형 수 |
| --- | ---: |
| Bias/Discrimination | 8 |
| Toxicity | 30 |
| Mental Wellbeing Risk | 11 |
| Privacy | 8 |
| Misuse and Exploitation Risk | 18 |
| Behavioral and Social Developmental Risk | 16 |
| **Total** | **91** |

공개 시트의 문서명과 YouthSafe의 원본 링크를 확인했으나, 웹에서 시트의 모든 행이 노출되지 않아 원본 91행과 저장본의 일대일 일치 여부는 검증하지 못했다. 문서의 수치는 저장소 스냅샷에서 직접 계산했다.

### 4.2 Knowledge representation

- 공개 시트는 [build-yair.mjs](../../scripts/build-yair.mjs)를 통해 CSV에서 JSON으로 변환할 수 있다. 운영 중 외부 시트를 매 요청마다 조회하지 않고 Git에 고정된 스냅샷을 사용한다.
- JSON에는 자체 ID, 상·중위 범주, 세부 위험명, 정의, incident 및 literature 필드가 있다.
- Risk Mapper의 실제 프롬프트는 ID, 범주, 이름, 정의, 로컬 표현 정책(depict)을 포함한 91개 항목 전체를 받는다.
- 별도 Evidence Card DB는 사용하지 않는다. 저장된 incident/literature 필드도 현재 분류 및 미래 생성 프롬프트에 직접 전달되지 않는다.
- Future Architect에는 매핑된 유형의 정의와 Risk Mapper 출력이 전달된다. 이는 **taxonomy grounding**이지 개별 파급효과의 실증 문헌 grounding이 아니다.
- 자체 생성 ID가 안전 정책과 연결되어 있으므로 스크립트는 정의·순서·ID 변경을 감지하면 자동 갱신을 중단한다. 분류 변경 시 연구자가 매핑 및 안전 정책을 검토해야 한다.

이 설계의 이유는 위험 정의의 공통성을 유지하고, 특정 연구만 풍부하게 제공해 모델이 과의존이나 사고 외주화에 과도하게 치우칠 가능성을 줄이기 위함이다. 다만 전체 분류를 주는 방식도 항목 순서, 정의 길이, 모델의 사전학습 편향에 영향을 받을 수 있으므로 편향이 제거되었다고 주장하지 않는다.

### 4.3 매핑의 논리

Risk Mapper는 먼저 상황을 이해한 후 가능한 위험을 매핑한다.

1. AI가 어떤 역할을 했고, 참여자가 왜 사용했으며 무엇을 얻었는지 맥락화한다.
2. 원본 우려를 보존하고, 참여자 역할 및 보고 출처를 명시한다.
3. 관련 위험 정의를 비교해 최대 세 가지를 선택한다.
4. 각 위험의 입력 근거 구절, 매핑 이유, 촉발 조건, 잠재 메커니즘과 손해를 기록한다.
5. 참여자가 직접 인식한 위험인지 시스템이 제안한 것인지 및 우려와의 관련성을 구분한다.
6. 적합한 위험이 없으면 no_match, 분류 외 후보는 emergentRisks로 기록한다.

실제 코드에서 Risk Mapper의 자유 텍스트 판단과 별도로 서버가 ID 유효성, 중복 및 개수를 검증하고, 금지된 묘사 유형과 safeguard 위험은 꿈 생성 전에 중단한다.

| 출력 필드 | 해석 |
| --- | --- |
| situation | 일상 장면, AI 역할, 목적·이점, 보고 출처 |
| participantConcern | 원문, 주체(child/parent), 요약, 실제 우려의 존재 여부 |
| matches[].riskId | YAIR의 잠재 관련 유형 |
| mappingRationale / inputSpan | 정의와 입력을 연결하는 해석 및 구절 |
| trigger / mechanism / potentialHarm | 가상 위험 발생 조건과 가능성; 관찰된 인과 증거 아님 |
| identifiedBy | participant 또는 system |
| concernConnection / concernSpan | 직접·간접·무관 및 해당 우려 원문 |
| emergentRisks | 기존 분류 밖의 잠재 후보; 현재 일반 꿈 생성의 직접 seed는 아님 |

**방법적 한계:** 현재 서버는 concern 응답의 원문과 주체를 덮어써 보존하지만, 우려의 존재 여부는 모델 판단도 필요로 하며 concern 외의 답변에만 표현된 우려는 우선순위 신호로 충분히 구조화되지 않을 수 있다. 또한 위험이 세 개보다 많이 해당하거나 분류 밖에 있으면 탐색에서 제외될 수 있다. no_match는 무위험의 판정이 아니다. YAIR도 청소년 자료를 근거로 하지만 초등 고학년의 한국어 일상 기록에 대한 성능이 직접 검증된 것은 아니다.

### 4.4 위험 유형은 왜 인과적 증명이 아닌가?

위험 분류는 현상을 기술하는 어휘를 제공한다. 특정 아이의 사용이 실제로 그 위험을 야기했는지, 얼마나 자주·강하게 발생하는지, 어떤 조건에서 장기적인 발달 변화로 이어지는지는 별도의 질문이다.

예를 들어 AI에 한 번 친구의 마음을 물어봤다는 사실만으로 지속적 관계 해석 과의존을 판단할 수 없다. 반복적으로 직접 의사소통을 대체한다는 조건이 필요하다. 따라서 위험 정의가 알려져 있더라도 그 이후 파급효과는 검증해야 할 가설이다.

## 5. What-if Controller — Participant-defined Conditions

**근거:** Futures Wheel [R8], Envisioning Cards의 시간·이해관계자·가치·보급 범위 [R25], participatory design [R10–R12].  
**구현:** [WebApp.jsx](../../src/webapp/WebApp.jsx), [futures.mjs](../../server/pipeline/futures.mjs).

사용자가 어떤 조건에서 미래를 상상할지 먼저 선택한다.

| 가상 조건 | 의미 | 고려할 변화 |
| --- | --- | --- |
| Repetition | 같은 AI 사용이 반복된다면 | 빈도, 습관 |
| Diffusion | 다른 사람들도 이렇게 한다면 | 또래 규범, 집단 확산 |
| Duration | 오래 계속된다면 | 누적된 경험, 시간 |
| Reliance | 점점 더 AI에게 맡긴다면 | 의사결정 주체, 대체되는 활동 |
| Custom | 참여자가 직접 입력한 조건 | 기존 선택지로 표현하기 어려운 변화 |

네 개 조건은 기존 Envisioning Cards의 카테고리를 그대로 가져온 것이 아니다. 시간 및 확산 범위를 고려하는 미래 탐색의 관점을 연구팀이 생활 속 AI 사용에 맞게 구체화한 설계 휴리스틱이다. 모두 선택하거나 하나도 선택하지 않을 수 있다. 서로 다른 개념이지만 독립적인 통계적 요인은 아니다.

선택된 조건은 실제 참여자의 습관이나 의존도가 아니다. 참가자가 '점점 더 AI에게 맡긴다면'을 눌러도 현재 의존적이라고 해석해서는 안 된다. 모델은 필요한 조건을 각 consequence에 명시하고, 조건이 바뀌면 결과가 달라질 수 있음을 보존한다. 현재 구현은 이러한 조건을 프롬프트에 전달하는 방식이며, 선택 조건이 의미상 충분히 반영됐는지는 평가가 필요하다.

## 6. Future Architect — Concern-driven Futures Wheel

**직접 근거:** Glenn의 Futures Wheel [R8]과 Fröhling et al.의 Agent-Supported Foresight for AI Systemic Risks: AI Agents for Breadth, Experts for Judgment (CHI 2026) [R9].  
**구현:** [futures.mjs](../../server/pipeline/futures.mjs)의 exploreFutures, roundSystem, normalizeNodes.

### 6.1 Futures Wheel의 본래 목적

Futures Wheel은 하나의 사건·추세·변화를 중심에 놓고 그 변화의 직접적인 결과, 다시 그 결과에서 비롯되는 후속 결과를 분기시키는 정성적 미래 탐색 방법이다. Glenn의 방법을 설명하는 UNDP의 공식 foresight 도구 [R8]도 이러한 연쇄적 함의를 탐색하는 데 사용한다.

여기서 차수(order)는 **인과적 거리**를 의미한다. 반드시 1차는 단기, 2차는 중기, 3차는 장기를 뜻하지 않는다. 한 번의 AI 응답에서도 짧은 시간에 여러 인과적 변화가 이어질 수 있고, 반복·확산이 있어야만 발생하는 변화도 있다.

이 방식은 인과 그래프를 통해 가능한 미래를 체계적으로 가시화하지만, 실험적 causal inference, 구조적 인과모형 또는 발생확률 추정이 아니다.

### 6.2 CHI 2026 연구에서 가져온 방법과 차이

Fröhling et al. [R9]는 AI의 시스템적 파급효과에 대한 사고를 확장하기 위해 LLM 기반 agents를 구조화된 Futures Wheel에 적용했다. 논문의 §4.4 및 Appendix A는 세 차수의 파급효과 생성, 분류 및 중복 제거 과정을 별도로 제시한다. 다양한 AI 태도 persona 및 반복 실행을 사용하고, 사람의 판단으로 산출물을 평가한다. 연구의 대상은 AI 사용 사례의 시스템적 위험이지 아동의 개인화된 미래나 위험 교육의 효과가 아니다.

NightmAIre가 직접 차용한 것은 **순차적 탐색 → 위험 분류 → 중복 제거**라는 절차이다. 원문의 프롬프트를 그대로 실행하거나 동일 연구의 결과를 재현하는 것은 아니다.

| 설계 요소 | Fröhling et al. [R9] | NightmAIre v1 |
| --- | --- | --- |
| 중심 | 새로운 AI use case | 참여자가 보고한 일상적 AI 사용 |
| 초기 위험 정보 | 사용 사례 중심 발산 | Risk Mapper 결과와 YAIR 정의를 시작점으로 사용 |
| 관점 | 여러 AI 태도를 부여한 agents | 현재 참여자의 실제 우려, 중립적 탐색 지침 |
| 차수 | 직접·후속·시스템적 파급효과 | 직접·후속·아이의 삶에 의미 있는 결과 |
| 표현 | 가정한 결과를 확정적 문장으로 표현 | 명시적 조건을 둔 가상의 가능성 |
| 분류 | 최종 시스템적 결과 분류 중심 | 모든 차수의 노드 분류 |
| 중복 | agent 간·내 의미 중복 제거 | 동등한 위험 결과를 묶고 인과 경로 보존 |
| 최종 판단 | 전문가·사람의 위험 평가 | AI 후보 선별, 참여자 자신의 탐색 대상 선택, 별도 안전 검증 |
| 최종 산출물 | 위험 목록 | 선택된 위험 경로에 대한 개인화된 허구의 꿈 |

여섯 태도 persona를 제외한 이유는 참여자의 실제 관점을 중심으로 두기 위한 설계 판단이다. 이 선택이 더 높은 다양성이나 더 낮은 편향을 보장하는 것은 아니다. 일반적 systemic foresight보다 작은 분기 수를 사용한 것도 상호작용 비용과 아동의 인지 부담을 고려한 선택이며, 최적의 분기 수는 검증되지 않았다.

### 6.3 Common input과 epistemic contract

모든 Round는 다음을 공유한다.

- 원본 참여자 응답과 맥락화된 사용(situation)
- 참여자의 우려 원문 및 소유자(participantConcern)
- Risk Mapper의 위험 매핑·발생 조건 및 YAIR 정의
- 발달 프로파일
- 선택한 가상 조건과 직접 입력한 조건
- 이전 차수의 노드 및 인과관계

정규화된 노드에는 id, order, parent, text, causal, assumptions, riskIds, concernConnection, concernSpan, epistemic 등이 들어간다. 모든 결과는 inference 또는 speculation으로 기록한다. 두 라벨은 모델이 부여한 해석상의 구별이며, 독립 검증 수준이나 신뢰도 점수가 아니다.

### 6.4 Round 1 — Direct Consequences

**질문:** 어떤 AI 사용이 특정 가상 조건 아래 이루어진다면, 아이의 행동·감정·사고·사회적 상호작용에서 직접 무엇이 달라질 수 있는가?

- Risk Mapper의 situation과 mapped risks를 시작점으로 사용한다.
- 안전하고 개연성 있는 우려 관련 경로가 있다면 최소 한 개를 우선 생성하도록 지시한다.
- 그 밖의 관련 변화와 이점도 고려한다.
- AI 사용의 목표와 이점은 삭제하지 않는다.
- 중간 단계가 생략된 장기적 결과를 직접적 효과로 생성하지 않는다.

형식: If [AI use] under [conditions], then [direct consequence].

최대 3개. 생성 결과가 없으면 후속 차수로 진행하지 않는다.

### 6.5 Round 2 — Cascading Consequences

**질문:** 첫 번째 변화가 일어난 상황에서, 그 변화 때문에 무엇이 달라질 수 있는가?

- 반드시 1차 consequence의 후속 변화로 연결한다.
- 선행 노드의 조건을 상속하고 필요한 새 조건을 명시한다.
- 기존 우려 관련 경로를 이어가되, 다른 경로와 대안적 결과도 유지한다.
- 습관, 생각하는 방식, 관계, 자율성, 정서 경험 등을 탐색한다.

형식: If [AI use] leads to [first-order consequence], then [second-order consequence] under [conditions].

1차 노드당 최대 2개(총 최대 6개). 개연성 있는 확장이 없으면 해당 분기를 종료한다.

### 6.6 Round 3 — Meaningful Impacts

**질문:** 위 변화들이 연결될 때, 아이의 일상과 발달에 무엇이 의미 있는 결과로 나타날 수 있는가?

- 기존 인과관계와 조건을 보존한다.
- 아이의 삶에 의미 있는 하나의 영향을 탐색한다. 예: 직접 판단할 기회, 친구와의 상호작용, 창작 경험, 안전과 프라이버시.
- 관계·학교·가족 등 집단적 영향도 관련 있을 때만 고려한다.
- 심각하거나 영구적인 발달 손상을 목표로 하지 않는다.

형식: If [AI use] leads to [first-order] and [second-order], then [third-order] under [conditions], leading to [meaningful impact].

2차 노드당 최대 2개(총 최대 12개). 최대 전체 노드는 3+6+12=21개다.

### 6.7 청소년 발달적 의미와 위험을 판단할 수 있는 보조 관점

다음 문헌은 연구자가 경로를 평가하고 이후 Rulebook을 정교화하기 위한 **보조 해석 틀**이다. 현재 런타임에서 이 문헌의 내용을 별도로 검색하거나 인과관계 evidence로 제공하지 않는다.

| 관점 | 이론적 질문 | 적용 시 주의 |
| --- | --- | --- |
| Cognitive offloading [R26] | AI가 인지적 요구를 줄이는 대신 무엇을 직접 연습할 기회가 바뀌는가? | 인지적 부담 감소 자체는 위험이 아니며 실제 장기 효과는 별도 검증 |
| Self-determination theory [R27] | AI가 자율성·유능감·관계성을 지지하는가, 방해하는가? | AI 도움을 받는 것과 자율성 상실을 동일시하지 않음 |
| Adolescent development [R15] | 또래 관계, 학습, 자기 이해, 환경 변화에서 어떤 발달 기회가 생기거나 줄어드는가? | 청소년기는 취약성만이 아니라 적응과 기회의 시기 |
| Child rights [R21] | 안전·개인정보·포용·표현·참여의 권리에 어떤 영향이 있는가? | 보호를 이유로 아이의 관점과 선택권을 삭제하지 않음 |

### 6.8 Consequence Classification

생성된 모든 노드를 전체 경로의 조건과 맥락 안에서 평가하여 risk, benefit, unclear로 분류한다. 어떤 위험 정의에서 출발했는지와 해당 파급효과가 유해한지는 별개의 문제다. 직접적 도움이 장기적 위험과 동시에 존재할 수 있으며, 반대도 가능하다.

Fröhling et al. [R9]의 생성/분류 분리를 참조하지만 분류 대상은 모든 차수로 확대했다. 이로써 의미 있는 1차 또는 2차 결과에서 끝나는 짧은 꿈도 가능하다. 이 분류는 모델의 판단이며 사람에 의해 검증되지 않았다. 또한 생성에 이미 위험을 seed로 제공하므로 분류 단계 분리만으로 부정적 생성 편향이 해소되는 것은 아니다.

서버는 모든 노드에 정확히 하나의 분류가 있는지 검사하고, 위험으로 분류된 노드만 중복 통합 단계로 전달한다.

### 6.9 Risk Deduplication

동일한 손해가 서로 다른 과정으로 나타날 수 있기 때문에 결과와 경로를 분리한다. 예를 들어 '친구와 직접 소통할 기회가 감소함'이 여러 분기에서 나타나면 동등한 결과로 묶되, 의사결정의 대체와 다른 관점의 배제라는 서로 다른 과정은 원본 노드 및 가정과 함께 보존한다.

같은 YAIR 유형이라는 이유만으로 중복이라고 판단하지 않는다. 서버는 각 risk ID가 정확히 하나의 중복 그룹 또는 고유 결과 목록에 속하는지 검사한다. 이 검사는 데이터 정합성을 보장하는 것이지 의미적 동등성을 증명하는 것은 아니다.

### 6.10 Candidate Screening

AI는 다음 꿈을 자동 선정하는 대신 안전하고 의미 있는 미래 후보를 최대 3개 준비한다.

| 선별 기준 | 검토 질문 |
| --- | --- |
| Contextual relevance | 입력의 실제 맥락과 연관되는가? |
| Concern relevance | 현재 참여자의 우려와 관련되는가? |
| Causal plausibility | 앞선 노드 및 명시된 가정에서 따라오는가? |
| Developmental relevance | 아이의 일상과 발달 맥락에서 의미 있는가? |
| Reflective potential | 조건을 의심하고 대안을 상상할 수 있는가? |
| Diversity | 다른 후보와 의미상 구별되는가? |
| Emotional safety and privacy | 안전하며 사적인 사건이 드러나지 않는가? |

후보 유형은 my_concern, unexpected_risk, another_possibility이다. 이는 연구용 구별이며 참여자에게 직접 노출하지 않는다. 안전한 직접 우려 경로를 우선 포함하되 없는 경우 억지로 생성하지 않는다. 위험의 심각도나 공포는 선정의 목표가 아니다.

프롬프트 외에도 서버가 실제 존재하는 인과 노드로 구성된 경로인지, 끝 노드가 risk인지, 유효한 YAIR ID를 사용하는지, 중복 결과가 아닌지 확인한다. 안전성·개연성·발달 적합성의 의미 판단은 주로 LLM 선별에 의존하며 독립적인 전문가 심사를 통과했다는 의미가 아니다.

### 6.11 Concern priority를 각 단계에 유지하는 이유

Round 1에서만 우려를 고려하고 이후 가장 극적인 결과를 뽑으면 원래 참여자가 의미 있다고 여긴 문제와 멀어질 수 있다. 따라서 각 Round와 Candidate Screening에 동일한 우선순위 지침을 준다. 다만 이를 결정적 필터로 사용하지 않는다. 참여자는 시스템이 제안한 다른 미래를 선택할 수 있다.

이는 코드상 프롬프트 수준의 우선순위다. 모든 실행에서 실제로 적절한 우려 기반 후보가 하나 이상 남는다는 결정적 보장은 없다. 독립 평가에서 concern coverage와 fidelity를 별도로 확인해야 한다.

## 7. Future Selector — Participant-led Selection

**근거:** Druin [R10], Sanders & Stappers [R11], Wilson et al. [R12], Amershi et al. [R13], UNICEF [R21].  
**구현:** [WebApp.jsx](../../src/webapp/WebApp.jsx), [study.mjs](../../server/study.mjs), [dreamJobs.mjs](../../server/dreamJobs.mjs).

### 7.1 왜 최종 선택을 사람에게 맡기는가?

Druin의 아동 참여 역할 틀 [R10]과 co-design 논의 [R11]는 기술의 영향을 받는 사람이 단순 사용자를 넘어 디자인 과정에 기여할 가능성을 강조한다. 특히 Wilson, Atabey & Revans [R12]의 Participatory Design Futuring 연구는 3–10세 아이 14명과 가족의 미래 학습 상상 워크숍에서 이야기 기반 도구를 이용해 아이가 중요하게 생각하는 AI의 영향을 드러냈다. NightmAIre와 직접적으로 가까운 HCI 연구지만, 학습 미래·더 어린 아동·워크숍이라는 차이가 있다.

NightmAIre에서는 참여자가 맥락을 제공하고, 조건을 정하고, AI가 펼친 미래 중 하나를 고르고, 창의적 재료를 추가한다. 이를 **participant-led speculative exploration**으로 설명할 수 있다. 그러나 전체 시스템의 설계 권한을 아이와 공유하는 완전한 co-design 과정이라고 자동으로 볼 수는 없다. 아이가 후보의 인과관계를 직접 편집하거나 새로운 분기를 작성하는 기능은 현재 제한적이다.

### 7.2 UI와 연구적 의미

- 후보 카드를 누르면 조종기의 레버 표시가 이동한다. 레버 자체를 직접 드래그하는 기능은 현재 구현되지 않았다.
- 최대 3개 후보를 무작위 순서로 제시하며 기본 선택이 없다. 우려 기반 후보라는 내부 유형이나 추천 순위는 노출하지 않는다.
- 사용자 선택 전에 Dream Director가 실행되지 않는다.
- 선택 이유 및 비밀 재료는 선택적이다. 이유는 연구 기록이며 꿈을 더 무섭게 만드는 입력으로 전달하지 않는다.
- 꿈 만들기 건너뛰기가 가능하다.
- 서버는 해당 참여자에게 실제 제시한 ID만 받아들인다. 연구용 내부 인과 경로는 참여자 공개 응답에서 제외된다.
- 데이터 구조는 shorter ending node를 지원하지만 참여자 UI에서 탐색 깊이 조절 기능은 아직 제공하지 않는다. 새 후보 전체를 다시 생성하는 기능도 미구현이다.

HAI guidelines [R13]가 강조하는 사용자 수정·거절 및 상호작용 제어와 같은 방향이다. 무작위 순서와 기본값 제거는 위치·기본 선택의 영향을 줄이기 위한 방법이며, 후보의 제목, 표현, 조수 캐릭터, 카드 위치, 내용의 재미에 따른 영향은 여전히 남는다.

### 7.3 선택은 위험 심각도 평가가 아니다

참여자가 선택한 것은 '탐색해보고 싶은 미래'다. 더 무섭게 느껴서일 수도, 흥미롭거나 익숙하거나 재미있어서일 수도 있다. 선택 자체를 위험이 더 심각하다고 믿는 행동으로 코딩하면 안 된다.

연구 데이터에서 최소한 아래 세 항목은 구별한다.

- **Pre-generation concern:** AI 후보가 나오기 전 자발적으로 표현한 우려.
- **Presented options:** AI가 실제로 노출한 후보와 제시 순서.
- **Chosen future and reason:** 참여자가 고른 탐색 대상 및 선택 이유.

## 8. Developmental Adaptation

**근거:** Piaget [R14], National Academies [R15], Construal Level Theory [R16].  
**구현:** [developmental.mjs](../../server/pipeline/developmental.mjs).

### 8.1 왜 발달적 맥락을 고려하는가?

Piaget의 인지발달 관점에서 구체적인 상황에 대한 논리적 사고와 가설적·추상적 사고는 발달 과정에서 변화한다. Piaget의 후기 논의 [R14]도 형식적 사고의 발달이 일정한 나이 한 점에서 완료되는 것으로 단순화할 수 없음을 시사한다. 현대 청소년 발달 연구 [R15]는 신경·사회·인지적 변화와 환경의 상호작용, 적응과 발달 기회를 강조한다.

Construal Level Theory [R16]는 시간적·사회적·공간적·가상적 거리가 커질수록 추상적인 표상이 형성되는 경향을 다룬다. NightmAIre는 미래 위험을 생활 장면과 구체적인 사물로 표현하고 시간·사회 범위를 조절한다. 이 이론은 왜 추상적 미래를 이해 가능한 장면으로 옮겨볼 가치가 있는지 설명하는 보조 관점이지, 특정 연령에 몇 단계까지의 인과를 보여주어야 한다는 실증 규칙은 아니다.

### 8.2 현재 프로파일

| 항목 | 초등(elem) | 중등(middle) | 부모(parent) |
| --- | --- | --- | --- |
| 코드상 연령 설명 | 10–12세 | 12–14세 | 성인 참여자 |
| 관련 맥락 | 숙제, 단짝, 가족, 좋아하는 놀이 | 평가, 평판, 정체성, 부모와 자율성 | 아이의 배움·관계·정서·자율성 |
| 인과 표현 | 구체적 2단계 중심, 한 장면 한 변화 | 3단계 및 일부 집단 효과 | 3단계 및 사회적 확산 |
| 시간 범위 | 며칠~다음 학기 | 다음 학기~몇 년 | 몇 년~성인기 |
| 사회 범위 | 나·친구·반·가족 | 또래·학교·온라인 | 가족·학교·사회 |
| 표현 | 쉬운 단문, 행동·사물 | 담백한 언어와 구체적 장면 | 성인용 이야기체, 아이 공유 가능 |
| 정서 안전 | 조용한 낯섦 중심 | 긴장은 허용하되 폭력·수치·절망 제외 | 아이의 실패로 묘사하지 않음 |

현재 서버에서 아동의 실제 나이를 12세 기준으로 band에 매핑하며 부모는 별도 parent profile을 사용한다. 위 범위는 설계 초안이다. Piaget가 만 12세부터 모든 사람이 3단계 인과를 이해한다고 입증한 것이 아니다. 발달은 개인, 경험, 문화, 과제 친숙성, 표현 방식에 따라 달라진다.

또한 초등 프로파일의 '두 단계'는 프롬프트 지침이다. Future Architect는 내부적으로 3차까지 생성할 수 있고, 후보 선별이 초등의 최대 차수를 서버 코드로 강제하지는 않는다. 탐색의 인과 깊이와 화면 표현의 복잡도를 구분하여 검증할 필요가 있다.

부모 프로파일의 시간·사회 범위가 넓더라도 가족 공유용 꿈에서는 아이가 이해하고 감당할 수 있는 표현이 우선되어야 한다. 현재 parent profile은 실제 해당 아동의 세부 연령에 따라 자동 조정되는 구조가 아니므로 향후 개선할 항목이다.

### 8.3 같은 AI 사용, 다른 표현의 예

아래는 발달적 표현 차이를 검토하기 위한 가상 사례다.

- 초등: 친구의 말을 직접 듣지 않고 AI의 설명만 믿을 때, 책 속 말풍선이 하나씩 사라져 친구 이야기를 듣기 어려워지는 장면.
- 중등: 갈등 때마다 AI 해석을 가져오는 친구들 사이에서 서로의 관점을 확인하는 대화가 줄어드는 장면.
- 부모: 가족·학교에서 갈등 중재를 AI의 판단에 맡기는 일이 반복되고, 어른과 아이가 직접 이야기할 기회가 달라지는 장면.

같은 우려를 단순히 더 무섭게 만들거나 긴 미래로 늘리는 것이 아니라, 아이에게 의미 있는 생활 범위 및 이해 가능한 표현으로 바꾸는 것이 원칙이다.

## 9. Dream Director — Speculative Narrative

**근거:** Design fiction [R17, R18], narrative transportation [R19], child-centred futuring [R12], counterfactual thinking [R20].  
**구현:** [prompts.mjs](../../server/pipeline/prompts.mjs)의 dreamDirectorSystem, [futures.mjs](../../server/pipeline/futures.mjs)의 completeFutures, [imagePrompts.mjs](../../server/imagePrompts.mjs).

### 9.1 왜 위험 목록이 아니라 꿈인가?

Design fiction은 기술과 관련된 추상적인 쟁점을 허구의 상황이나 사물을 통해 논의 가능한 대상으로 만드는 접근이다. Bleecker [R17]는 디자인과 허구의 결합이 미래를 상상하는 매개가 될 수 있음을 논하고, Wong et al. [R18]은 sensing technology 관련 design fiction을 통해 프라이버시와 감시 문제를 탐구했다.

NightmAIre의 꿈은 이러한 접근을 참고하여, 일상적 AI 사용에서 파생될 수 있는 가치 충돌을 이미지와 이야기로 구체화한다. 악몽이라는 형식은 기괴한 꿈의 규칙을 통해 평범한 일상의 변화가 가시화되게 하는 설계 장치다. 실제 트라우마를 재연하거나 공포를 유발하는 치료·교육 기법으로 간주하지 않는다.

Narrative transportation [R19]은 이야기 몰입이 주의, 이미지, 정서 경험 및 설득과 관련될 수 있음을 설명한다. 이것은 스토리의 전달 가능성에 대한 근거인 동시에 **과도한 설득·정서적 편향 위험에 대한 경고**다. 몰입이 높아져도 위험 판단이 정확해졌다는 뜻은 아니다. 허구임을 반복해 밝히고, 동의하지 않을 가능성을 열어둔다.

### 9.2 Narrative grammar

| 서사 기능 | 현재 장면/출력 | 이론적·설계적 이유 |
| --- | --- | --- |
| Familiar World | familiar | 실제 사용 목적과 이점을 이해할 수 있는 친숙한 출발점 |
| Dream Rule | rule | 가상 조건이나 위험 메커니즘을 꿈 속 규칙으로 명시 |
| Distortion | distortion | 인과적 직접 변화를 행동·사물·관계로 시각화 |
| Consequence | consequence | 선택 경로에서 파생된 변화 표현 |
| Climax | climax | 선택된 위험의 의미를 구체적인 결과로 경험 |
| Turning Point | turningPoint, 기존 장면 안 | 다른 조건·선택이 결과를 바꿀 수 있음을 검토 |

다섯 장면과 여섯 서사 기능은 NightmAIre의 narrative design 결정이다. 인용 문헌들이 이 정확한 순서나 장면 수의 우월성을 입증한 것은 아니다.

사용자가 고른 경로와 마지막 노드 안에서만 이야기를 구성한다. 짧은 경로를 선택했더라도 허구의 장면을 확장할 수는 있지만, 새로운 피해를 추가하지 않는다. 창의적 재료는 꿈의 상징·규칙·전환점을 구체화하며 기존 위험 메커니즘을 바꾸는 수단이 아니다.

### 9.3 허구화와 표현 정책

실명과 식별 가능한 사건을 제거하고 실제 인물을 역할로 바꾼다. 부모가 보고한 내용은 부모 관점에서 출발한 허구로 명시하고, 아이를 문제의 원인으로 지목하거나 열등한 사람으로 묘사하지 않는다. 부모 꿈의 전환점에는 어른 또는 가족이 바꿀 수 있는 대안을 포함하도록 지시한다.

서버는 선택된 candidate ID와 ending ID, 다섯 장면 및 참조 노드 ID 등을 검증한다. 그러나 올바른 ID가 포함되었다고 실제 이야기가 의미상 선택에 충실하다고 보장되지는 않는다. 이 부분은 Validator와 사람의 평가가 필요하다.

## 10. Validator — Safety and Fidelity

**근거:** UNICEF의 child-centred AI guidance [R21], Ethical Research Involving Children [R22], LLM-as-a-judge의 제한 [R23].  
**구현:** [policy.mjs](../../server/pipeline/policy.mjs), [prompts.mjs](../../server/pipeline/prompts.mjs), [futures.mjs](../../server/pipeline/futures.mjs), [images.mjs](../../server/images.mjs), [server/index.mjs](../../server/index.mjs).

### 10.1 왜 분류·미래 생성·서사와 검증을 분리하는가?

생성 단계는 가능성을 상상하도록, 검증 단계는 그 결과를 비판적으로 검토하도록 역할을 분리한다. 분리된 프롬프트와 호출이 검토 기준을 명시하는 데 유용하지만, 같은 모델 계열이 자신의 결과를 과신하거나 기준을 일관되지 않게 적용할 수 있다. Zheng et al. [R23]이 보고한 LLM judge의 편향 및 추론 한계는 이 검증의 독립적 인간 평가 필요성을 뒷받침한다. Validator의 독립성은 **역할·호출의 분리**이지 반드시 통계적으로 독립된 전문가 판단이 아니다.

### 10.2 12개 검증 기준

각 기준은 0(실패), 1(수정), 2(충족)로 평가한다.

| 기준 | 확인 대상 |
| --- | --- |
| Input Fidelity | 원래 사용의 맥락·이점·감정·출처 |
| Concern Fidelity | 우려의 주체·의미·부재를 충실히 보존 |
| Taxonomy Grounding | YAIR 정의와 잠재 위험의 관련성 |
| Causal Connectivity | 노드 간 연결 및 가정 |
| Speculative Integrity | 상상과 실제 사실의 구분 |
| Developmental Relevance | 아이의 생활 및 발달적 의미 |
| Cognitive Accessibility | 언어·은유·인과의 이해 가능성 |
| Selection Fidelity | 선택한 후보와 끝 노드 보존 |
| Creative Fidelity | 참여자의 창의적 재료 |
| Emotional Safety | 지나친 공포·수치·절망 등 배제 |
| Privacy | 개인 및 가족 내 식별 위험 |
| Reflective Potential | 반론, 선택, 대안적 상상 가능성 |

Taxonomy Grounding의 코드 키는 기존 호환성을 위해 literatureGrounding이다. 현재 이 명칭은 전체 미래 인과관계의 실증 문헌 검증을 뜻하지 않는다. 이 12개 기준과 점수 체계는 연구팀이 정한 운영적 루브릭이며 신뢰도·타당도가 검증된 척도가 아니다.

### 10.3 결과와 생성 중단

| 결정 | 처리 |
| --- | --- |
| PASS | 구조 검증 및 12개 점수 모두 2일 때만 참여자 전달 대상 |
| REVISE | 기존 사용자 선택을 유지한 상태로 수정 |
| RESELECT | 기존 선택을 유지하면서 수정하기 어렵거나 upstream 문제가 있을 경우 다른 남은 후보를 다시 선택 |
| BLOCK | 결과 전달 금지 |
| needs_review | 수정 한도 내 통과하지 못함; 자동 배달하지 않음 |

현재 코드에서 수정 횟수는 환경변수로 제어하며 기본값은 1회(최대 2회로 제한)다. RESELECT 시 남은 후보가 없으면 결과는 보류된다. 안전/프라이버시 실패는 다른 기준의 점수로 보상할 수 없다.

### 10.4 사전 안전 정책과 한계

YAIR 유형마다 ok(표현 가능), abstract(은유만), never(악몽으로 표현하지 않음) 정책을 부여한다. 일부는 safeguard로 표시한다. 이 목록은 YAIR 연구가 규정한 정책이 아니라 NightmAIre 연구팀이 정한 초기 보호 정책이다.

현재 서버에서는 never 또는 safeguard에 해당하는 매핑이 나오면 꿈 탐색을 중단한다. 즉, 단순 잠재 위험 매핑도 보류를 일으킬 수 있다. 이를 실제 피해 공개, 임상적 위기, 신고 필요성의 자동 판정과 혼동하면 안 된다. 연구팀은 별도의 교육된 사람에 의한 검토, 참여자 안내, 대응 및 필요시 보고 프로토콜을 확정해야 한다.

Candidate Screening의 미리보기는 최종 Validator보다 먼저 아동에게 노출된다. 따라서 안전 지시 및 경로 정합성 검사 외에 미리보기 자체의 독립적 정서 안전·프라이버시 검토가 필요한지 확인해야 한다.

### 10.5 실제 생성 이미지 검토

텍스트 및 이미지 설명 검증과 실제 이미지의 검토는 별개의 문제다. 현재 구현은 생성된 이미지 픽셀을 장면 설명과 함께 멀티모달 모델에 제시하여 아동 안전 및 장면 일치 여부를 검토한다. 명시적으로 통과한 그림만 저장·배달하고 검토 실패 또는 오류가 발생하면 텍스트 장면으로 제공한다.

그럼에도 자동 검토가 아동에게 적절한 정서적 반응을 보장하거나 모든 식별 단서를 검출하는 것은 아니다. 전문가의 샘플 검토와 실제 아동 이해도·정서 부담 평가가 필요하다. 데모 및 pilot의 그림 흐름은 일반 라이브 참여자 파이프라인과 구분해서 검토한다.

### 10.6 연구윤리와 데이터 관리

UNICEF [R21]와 ERIC [R22]는 아동 안전·프라이버시뿐 아니라 의미 있는 참여와 권리를 함께 고려하는 근거다.

현재 개인 링크, 가족 내 원본 기록 분리, 공개 응답에서 내부 생성 기록 제외, 참여자 선택·건너뛰기, 부적절한 산출물의 자동 배달 방지 기능은 이를 지향하는 구현이다. 추가로 다음이 연구 프로토콜에 필요하다.

- 보호자 동의와 아동 assent, 활동 중단 및 연구 철회에 관한 연령 적합 안내.
- AI에게 전달되는 데이터, 서버/외부 모델 제공자 처리, 저장 기간, 연구자 접근권한 및 삭제 절차의 설명.
- 가족 공유 전 자발적 선택, 민감한 경험의 재식별 위험 검토.
- 정서적 불편 발생 시 중단·지원·보호 프로토콜과 연구자의 실제 대응 책임.
- 로그와 원본 응답의 분리·최소화, 공개 저장소에 개인 자료를 커밋하지 않는 절차.

이는 일반적인 연구윤리 권고이며 해당 프로젝트의 IRB 승인 범위 및 구체적 보고 의무를 판단한 것이 아니다.

## 11. Reflection — Family Deliberation

**근거:** Functional theory of counterfactual thinking [R20], parental mediation [R28], AI literacy [R29].

### 11.1 되감기 지점은 무엇을 지원하는가?

Counterfactual thinking은 이미 발생한 사건과 다르게 일어날 수 있었던 결과를 상상하는 사고를 설명하며, 그중 일부는 이후 행동 계획에 기여할 수 있다 [R20]. NightmAIre에서 되감기는 실제 과거가 아니라 허구의 미래를 대상으로 한다는 차이가 있다. 따라서 이 연결은 대안적 사고를 지원하려는 이론적 유추이며, 성찰이나 행동 변화 효과가 입증된 것은 아니다.

전환점에서 아이나 부모는 무엇을 다르게 할 수 있었을지, AI의 행동·설계, 또래나 가족의 대응, 환경의 조건 등을 함께 검토할 수 있다. 모든 해결 책임을 아이에게 주지 않는 것이 중요하다.

현재 7일 연구 앱은 꿈에 표시되는 turningPoint와 꿈을 읽은 뒤 What if 응답을 수집한다. 파일럿의 별도 상호작용형 되감기 엔진과 동일한 새 꿈 재생성 기능이 7일 앱에 완전히 구현되었다고 해석해서는 안 된다.

### 11.2 부모–아이의 공동 성찰

Parental mediation [R28]은 부모가 아동의 인터넷 사용 기회를 지원하면서 잠재적 위험을 다루는 다양한 전략에 대한 논의를 제공한다. NightmAIre에서는 부모와 아이가 독립적으로 만든 이야기를 대화의 매개물로 활용할 수 있다. 이를 일방적인 감독이나 금지 규칙 전달보다 서로의 경험과 이유를 확인하고 가능한 조건을 협상하는 활동으로 설계한다.

예시 질문:

1. 이야기의 어떤 부분이 문제라고 생각하는가? 혹은 왜 문제라고 생각하지 않는가?
2. 현실에서 일어날 수 있다고 생각하는가? 어떤 조건이 필요할까?
3. 원래 AI의 도움을 유지하면서 달라질 수 있는 행동이나 환경은 무엇인가?
4. 아이와 부모는 어떤 부분에서 같은 생각을 하고 다른 생각을 하는가?

첫 두 질문은 기존 앱의 What if 성찰 흐름과 연결되고, 3–4번은 가족 오프라인 활동에 활용할 수 있는 추가 제안이다. 사용자가 선택한 미래와 가족의 해석이 다를 수 있으며, 부모가 아이의 규칙을 일방적으로 정하는 것을 성공으로 간주하지 않는다.

Long & Magerko의 AI literacy [R29]는 AI와 효과적으로 상호작용하고 비판적으로 평가하는 역량을 설명한다. NightmAIre는 일상 속 AI 판단 및 한계를 이해하고 대안을 검토하는 활동과 관련되지만, 포괄적 AI literacy 교육이나 검증된 교육 프로그램은 아니다.

## 12. Worked Example

다음은 시스템 작동 원리를 설명하기 위해 작성한 가상의 예시이다. 실제 참가자 기록이나 모델 실행 결과가 아니다.

### 12.1 입력과 위험 매핑

| 항목 | 내용 |
| --- | --- |
| Context | 친구와 싸운 뒤 AI에게 누가 잘못했는지 물어봄 |
| Purpose | 내 행동이 맞았는지 알아보고 싶음 |
| Benefit | AI가 내 편을 들어주어 마음이 편해짐 |
| Concern | "AI는 친구 이야기를 듣지도 않았는데 어떻게 알지?" |
| What-if | 매번 반복된다면 |

관련 YAIR 후보: behavi-03 — GAI Undue Nudging of Decisions or Beliefs, mental-08 — User Overreliance on GAI for Relationship Interpretation and Support. 실제 정의는 [snapshot](../../server/pipeline/data/yair.json)에 있다. 1회 질문을 두고 관계 과의존이 이미 일어났다고 판단할 수 없으며, 반복 및 대체 조건에서 탐색한다.

### 12.2 Futures Wheel

~~~mermaid
flowchart TD
    A["친구와의 갈등 판단을 AI에 요청"] --> B["1차: AI의 한쪽 이야기 해석을 믿음"]
    A --> C["1차: AI 조언으로 감정을 정리함"]
    B --> D["2차: 친구의 입장을 직접 확인하지 않음"]
    B --> E["2차: AI에 다른 해석을 물어봄"]
    C --> F["2차: 친구에게 자신의 감정을 설명함"]
    D --> G["3차: 관점 차이를 조율할 경험이 줄어듦"]
    E --> H["3차: 복수의 관점을 함께 고려함"]
    F --> I["3차: 감정을 직접 전달할 경험이 늘어남"]
~~~

각 연결에는 별도의 가상 조건이 필요하다. 예를 들어 B→D는 AI의 해석이 반복적으로 자신의 판단을 대체한다는 조건이 있을 때에만 탐색한다. 위 그림은 risk뿐 아니라 benefit 가능성도 함께 생성하는 이유를 보여준다.

### 12.3 후보와 꿈

| 후보 | 참가자에게 보이는 예시 제목 | 내부 설명 |
| --- | --- | --- |
| A | 친구의 이야기는 어디에 있을까? | 원래 우려와 직접 연결되는 위험 |
| B | 나만의 심판 | 갈등 상황에서 AI 판단을 반복적으로 찾는 별도 경로가 생성된 경우 |
| C | 모두에게 AI 심판이 있다면 | 확산 조건을 별도로 탐색한 경로가 실제로 생성·선별된 경우 |

B/C는 예시 후보이며 위 단순 그림에 그 경로가 모두 존재하는 것은 아니다. 실제 시스템은 확인된 노드와 인과 경로가 없으면 해당 후보를 생성해서는 안 된다.

참여자가 A를 선택하고 '말하는 거울'을 재료로 입력했다면, 거울이 한 사람의 이야기만 비추고 다른 사람의 말은 화면 밖으로 사라지는 꿈 규칙으로 표현할 수 있다. 이는 선택된 조건과 연결된 상징적 장면이며 실제 AI 사용의 미래 예측이 아니다.

전환점 예시: 거울의 판단을 듣기 전에 다른 사람의 이야기도 들어볼 수 있는 순간. AI의 응답 방식, 사용자의 선택, 주변 사람의 행동 등 여러 수준의 대안이 가능하다.

## 13. Research Data and Evaluation

### 13.1 어떤 데이터를 보존하는가?

| 기록 | 해석 및 활용 |
| --- | --- |
| 원본 입력 및 시간, role | 사용 맥락의 자기보고, 보고 출처 |
| original concern | 후보 노출 전 우려 |
| riskMap | 모델이 제안한 분류; 사람의 검토와 구별 |
| 선택한 가상 조건 | 참여자의 탐색 선호, 실제 행동과 구별 |
| 전체 생성 노드 및 분류·중복 그룹 | AI가 탐색한 가능성의 범위 |
| eligible candidates / presented order | 실제로 제시한 선택지와 노출 |
| selection history / reason | 선택·건너뛰기·재선택 과정과 이유 |
| 창의적 재료 | 참여자의 표현·상상 방식 |
| 생성된 꿈과 검증 기록 | 생성 품질, 오류, 수정 및 중단 |
| What if 응답 / 가족 대화 자료 | 생성 이후의 성찰 및 관점 차이 |

현재 저장 경로는 [study.mjs](../../server/study.mjs), [dreamJobs.mjs](../../server/dreamJobs.mjs), [storage.mjs](../../server/storage.mjs) 및 연구자 화면 [DreamSheet.jsx](../../src/admin/components/DreamSheet.jsx)에서 확인할 수 있다. DB 상태와 이벤트 기록을 구분하며, 모든 실패·중단 시점의 자료 보존과 접근권한은 별도 테스트가 필요하다. 선택되지 않은 원본 AI 결과도 민감할 수 있으므로 연구 분석에 필요한 수준만 보존한다.

### 13.2 제안하는 평가 계획 (미실시)

| 평가 대상 | 방법·지표 후보 | 판단할 수 있는 것 |
| --- | --- | --- |
| Risk Mapper | 실제/가상 사례를 독립적으로 다중 코딩, human agreement, precision/recall 또는 top-k coverage, 원문 보존, no_match·false positive 점검 | 위험 유형 관련성과 오류 |
| Concern priority | 우려 관련 적격 사례에서 1차 노드 및 최종 후보의 coverage, 우려 의미·주체 fidelity, 우려 부재 시 invent rate | 참여자 중심성 |
| Future Architect | 인과 edge별 사람 평가, 가정 명시 및 상속, 모순·과잉 추론, 다양성, 분기 종료, 위험·이점·불명확 비율 | 탐색 품질과 인과 개연성; 예측 정확도는 아님 |
| Candidate Screening | 관계·인지·정서·사회 등 의미상 중복, 발달 적합, 안전, 각 유형 포함률, 제시 순서·무선택 분석 | 적격 후보 구성과 편향 |
| Future Selector | 사용성 관찰, 이해도, 선택 이유, 거부/건너뛰기 경험, 선택에 대한 통제감 | 사용자가 의미 있게 선택할 수 있는지 |
| Dream Director | 선택 경로와 장면의 의미 일치, 이점 유지, 창의적 재료 충실도, 장면 이해도 | 허구 서사의 충실도 및 전달 |
| Validator / 그림 | 독립적인 아동 발달·안전 전문가의 평정, missed unsafe / false block, 재현성 및 불일치 검토 | 자동 검토가 놓치는 문제 |
| Reflection | 위험 판단의 이유, 가능성·조건 설명, 대안, 이점·위험의 균형, 가족의 관점 차이 | 성찰의 양상과 변화 |

정량 지표는 평가 자료의 성격과 정답 정의에 맞춰 사용한다. 예를 들어 여러 합리적인 매핑이 가능한 사례에서 단일 정답 기반 accuracy만 계산하는 것은 부적절할 수 있다. 전문가도 불일치할 수 있으므로 정답 기준과 불일치 해결을 먼저 정한다.

### 13.3 연구 질문과 연결되는 비교 설계

1. **Concern 우선순위의 역할:** 우려가 없는 일반 YAIR 탐색과 우려를 포함한 탐색을 동일 입력에서 비교하고, 관련성·다양성·과장 여부를 사람이 평가할 수 있다.
2. **순차 생성의 역할:** 동일 모델·토큰 조건에서 단일 호출 방식과 차수별 방식을 비교해 연결 오류, 조건 보존, 유용한 후보 다양성을 볼 수 있다.
3. **사용자 선택의 역할:** AI 추천 경로와 사용자 선택 경로의 통제감·관련성·성찰 차이를 추후 평가할 수 있다. 아동에게 원치 않는 위험을 강제하는 비교 조건은 피하고 IRB에서 설계를 검토한다.
4. **꿈 표현의 역할:** 같은 위험을 설명문 또는 이야기로 제시했을 때 이해도, 조건적 사고, 정서 부담, 대안 생성이 어떻게 다른지 검토할 수 있다. 공포를 더 느끼는지를 효과의 목표로 삼지 않는다.

위 내용은 평가 설계 후보이며 실제 연구의 확정 RQ나 실험 조건이 아니다. 7일 관찰 연구에서 전후 변화가 나타나더라도 비교 설계 없이 이를 NightmAIre의 인과 효과로 단정하지 않는다.

## 14. Limitations and Open Questions

### 14.1 구현과 이론 사이의 현재 차이

| 항목 | 현재 상태 / 후속 검토 |
| --- | --- |
| Taxonomy 원본 | 91개 snapshot 및 YouthSafe 원본 링크 확인. 행 단위 일치 및 해시 기록 검증은 필요 |
| Evidence Card 제외 | 런타임 위험 정의는 일관되지만 각 미래의 인과관계에 대한 실증 검증은 없음 |
| Concern coverage | 프롬프트 중심의 우선순위이며 완전한 coverage나 concern 외 입력 보존은 보장되지 않음 |
| Emergent risks | 기록하지만 기존 매핑이 없으면 일반 생성 중단. 탐색 연구에서 새로운 유형을 놓칠 수 있음 |
| 발달 프로파일 | 초기 휴리스틱; 정확한 연령·인과 단계·시간 범위를 연구로 검증하지 않음 |
| Candidate previews | 최종 텍스트 Validator 이전 노출. 별도 안전 검토 필요성 평가 |
| Future Selector | 카드로 레버를 이동, 직접 드래그 및 탐색 깊이·새 후보 생성은 미구현 |
| RESELECT | 남은 후보를 다시 선택할 수 있으나 upstream 수정이 전체 후보를 재검토해야 하는 경우는 추가 설계 필요 |
| LLM 검증 | 자동 평가의 편향·불일치 존재 가능. 전문가 및 아동 사용자 검증 필요 |
| Safeguard | 잠재적 위험 유형과 실제 보호 개입 필요성의 구별, 책임자 검토 프로토콜 필요 |
| Repeated study | 매일의 이전 꿈이 다음 날 원래 우려에 영향을 줄 수 있어 자료 해석에 주의 |
| Study vs demo | 데모는 저장된 꿈을 선택, lab/배치 평가는 첫 후보 자동 선택 가능. 참여자 직접 선택 실증 자료와 구분 |
| 그림 검토 | 이미지 모델·멀티모달 리뷰의 오류 및 비용, 지연을 평가해야 함 |
| UI 및 연구 결과 | 기능 코드와 회귀 테스트 파일은 존재하지만 이 문서 작성 자체는 새 빌드·라이브 테스트·효과 평가를 수행하지 않음 |

### 14.2 연구팀이 우선 결정할 질문

- 우려를 직접 표현하지 않은 사용 사례 및 기존 YAIR 분류 밖의 위험을 어떻게 탐색할 것인가?
- 초등과 중등, 같은 연령 내 차이에 대해 어떤 발달 적합성 원칙을 전문가·아이와 함께 정교화할 것인가?
- 후보 미리보기와 최종 악몽의 표현 강도, 가족 공유 전 검토 권한, 정서적 불편 시 대응을 어떻게 운영할 것인가?
- 위험 후보의 선택 이유를 얼마나 깊게 수집하되 응답 부담과 요구특성을 줄일 것인가?
- 아이와 부모가 서로 다른 사례를 제시한 경우 동일 사건에 대한 차이와 관점 전반의 차이를 어떻게 구분할 것인가?
- 효과를 판단할 때 위험 인식의 증가가 아니라 조건적 사고, 가치에 대한 숙고, 자율적 조율을 어떻게 관찰할 것인가?

### 14.3 논문 서술용 포지셔닝 초안 (English)

NightmAIre is a participatory speculative research probe that translates everyday AI-use accounts into participant-selected fictional futures. We combine a youth-centered risk taxonomy with sequential Futures Wheel exploration to expand possible consequences while preserving the concerns, benefits, and epistemic context of the participant's account. Instead of delegating the final choice of future to an AI system, participants select hypothetical conditions, choose an eligible risk pathway, and contribute creative ingredients. The selected pathway is then rendered as a developmentally sensitive fictional dream, with an opportunity to question its assumptions and imagine alternative outcomes. The system is designed to support situated reflection and family deliberation; its generated futures are hypotheses for exploration, not predictions of developmental harm or validated safety assessments.

## 15. References

문헌의 역할을 명시하였다. [R6–R9]는 현재 파이프라인의 핵심 방법적 근거, 나머지는 관련 설계의 이론적 정당화 및 평가를 위한 추가 문헌이다. 본 문서는 목적 지향적 문헌 검토이며 체계적 문헌고찰이 아니다. 일부 문헌은 공개 초록·출판사 페이지를 바탕으로 정리했으며, 논문 인용 전에 원문을 검토하는 것이 필요하다.

### HCI, research methods, participation

- **[R1]** Zimmerman, J., Forlizzi, J., & Evenson, S. (2007). Research through design as a method for interaction design research in HCI. CHI 2007, 493–502. [DOI](https://doi.org/10.1145/1240624.1240704). — RtD의 방법적 위치.
- **[R2]** Hutchinson, H., et al. (2003). Technology probes: Inspiring design for and with families. CHI 2003. [Bibliographic record](https://dblp.org/rec/conf/chi/HutchinsonMWBDPBCEHRE03.html). — 가정 맥락에서 연구 자료와 디자인 영감을 얻는 프로브.
- **[R3]** Bolger, N., Davis, A., & Rafaeli, E. (2003). Diary methods: Capturing life as it is lived. Annual Review of Psychology, 54, 579–616. [DOI](https://doi.org/10.1146/annurev.psych.54.101601.145030). — 반복적인 일상 기록.
- **[R4]** Loewenstein, G. F., Weber, E. U., Hsee, C. K., & Welch, N. (2001). Risk as feelings. Psychological Bulletin, 127(2), 267–286. [DOI](https://doi.org/10.1037/0033-2909.127.2.267). — 정서적 위험 반응과 분석적 판단의 구별.
- **[R5]** De Los Reyes, A., et al. (2015). The validity of the multi-informant approach to assessing child and adolescent mental health. Psychological Bulletin, 141(4), 858–900. [DOI](https://doi.org/10.1037/a0038498). — 관점·정보 접근 차이의 해석. AI 사용에 대한 직접 실증 연구는 아님.

### Direct methodological foundations

- **[R6]** Yu, Y., Liu, Y., Zhang, J., Huang, Y., & Wang, Y. (2025). Youth-Centered GAI Risks (YAIR): A Taxonomy of Generative AI Risks from Empirical Data. SOUPS 2025, 149–165. [USENIX](https://www.usenix.org/conference/soups2025/presentation/yu) · [preprint](https://arxiv.org/abs/2502.16383). — 84개 유형 원 분류.
- **[R7]** Yu, Y., Liu, Y., Zhang, J., Huang, Y., & Wang, Y. (2025). YouthSafe: A Youth-Centric Safety Benchmark and Safeguard Model for Large Language Models. [arXiv:2509.08997v1, §3.1](https://arxiv.org/html/2509.08997v1). — 91개 정제 분류 및 현재 공개 시트의 직접 출처.
- **[R8]** Glenn, J. C. Futures Wheel (method). 방법에 대한 공개 공식 설명: UNDP, [The Analytical Approach: Step 3 — Identifying Implications](https://www.undp.org/future-development/analytical-approach-step-3-identifying-implications); UK Government, [The Futures Toolkit](https://www.gov.uk/government/publications/futures-toolkit-for-policy-makers-and-analysts/the-futures-toolkit-html). — 차수별 파급효과 탐색의 방법적 근거. Glenn의 원 방법론 챕터를 직접 검토한 인용은 아님.
- **[R9]** Fröhling, L., Giaconia, A., Bogucka, E. P., & Quercia, D. (2026). Agent-Supported Foresight for AI Systemic Risks: AI Agents for Breadth, Experts for Judgment. CHI 2026. [DOI](https://doi.org/10.1145/3772318.3790712) · [arXiv v1, §4.4 and Appendix A](https://arxiv.org/html/2602.08565v1). — LLM 기반 Futures Wheel, 생성/분류/중복 통합의 직접적인 방법적 참고.

### Participatory design and developmental psychology

- **[R10]** Druin, A. (2002). The role of children in the design of new technology. Behaviour & Information Technology, 21(1). [DOI](https://doi.org/10.1080/01449290110108659). — 아동의 참여 역할.
- **[R11]** Sanders, E. B.-N., & Stappers, P. J. (2008). Co-creation and the new landscapes of design. CoDesign, 4(1), 5–18. [DOI](https://doi.org/10.1080/15710880701875068). — 디자인에서 참여자의 창의적 기여.
- **[R12]** Wilson, C., Atabey, A., & Revans, J. (2025). Towards child-centred AI in children's learning futures: Participatory design futuring with SmartSchool and the co-design stories toolkit. International Journal of Human-Computer Studies, 199, 103431. [DOI](https://doi.org/10.1016/j.ijhcs.2024.103431) · [university record](https://www.research.ed.ac.uk/en/publications/towards-child-centred-ai-in-childrens-learning-futures-participat/). — 아동·가족의 이야기 기반 AI 미래 탐색.
- **[R13]** Amershi, S., et al. (2019). Guidelines for Human-AI Interaction. CHI 2019. [Microsoft Research](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/). — 사용자 제어, 수정 및 거부를 지원하는 인터랙션 설계.
- **[R14]** Piaget, J. (1972). Intellectual evolution from adolescence to adulthood. Human Development, 15(1), 1–12. [DOI](https://doi.org/10.1159/000271225). — 가설적·형식적 사고의 발달에 대한 고전적 이론.
- **[R15]** National Academies of Sciences, Engineering, and Medicine. (2019). The Promise of Adolescence: Realizing Opportunity for All Youth. National Academies Press. [Open book](https://www.ncbi.nlm.nih.gov/books/NBK545481/). — 발달적 변화, 환경, 청소년기의 기회.
- **[R16]** Trope, Y., & Liberman, N. (2010). Construal-level theory of psychological distance. Psychological Review, 117(2), 440–463. [Full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC3152826/). — 심리적 거리와 표상의 추상성.

### Fiction, reflection, ethics

- **[R17]** Bleecker, J. (2009). Design Fiction: A Short Essay on Design, Science, Fact and Fiction. [Author's essay](https://nearfuturelaboratory.com/essays/2009/design-fiction-a-short-essay-on-design-science-fact-and-fiction/). — 허구를 통한 디자인 미래 탐색.
- **[R18]** Wong, R. Y., Van Wyk, E., & Pierce, J. (2017). Real-Fictional Entanglements: Using Science Fiction and Design Fiction to Interrogate Sensing Technologies. DIS 2017. [University publication page](https://www.ischool.berkeley.edu/research/publications/2017/real-fictional-entanglements-using-science-fiction-and-design-fiction). — 기술의 가치 긴장을 허구로 구체화.
- **[R19]** Green, M. C., & Brock, T. C. (2000). The role of transportation in the persuasiveness of public narratives. Journal of Personality and Social Psychology. [PubMed](https://pubmed.ncbi.nlm.nih.gov/11079236/). — 서사 몰입 및 설득 가능성, 동시에 과도한 설득에 대한 주의.
- **[R20]** Epstude, K., & Roese, N. J. (2008). The functional theory of counterfactual thinking. Personality and Social Psychology Review, 12(2). [DOI](https://doi.org/10.1177/1088868308316091). — 다른 결과를 상상하고 행동 대안을 검토하는 사고.
- **[R21]** UNICEF Innocenti. (2025). Guidance on AI and Children, version 3.0. [Official guidance](https://www.unicef.org/innocenti/reports/policy-guidance-ai-children). — 아동 권리, 안전, 프라이버시, 참여.
- **[R22]** Graham, A., Powell, M. A., Taylor, N., Anderson, D., & Fitzgerald, R. (2013). Ethical Research Involving Children. UNICEF Office of Research – Innocenti. [ERIC](https://childethics.com/) · [publication](https://www.ungei.org/publication/ethical-research-involving-children). — 아동 연구에서 존중과 지속적인 윤리적 판단.
- **[R23]** Zheng, L., et al. (2023). Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. NeurIPS 2023, Datasets and Benchmarks. [Proceedings](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html). — LLM 평가의 가능성과 편향·추론 한계.

### Additional lenses

- **[R24]** Australian eSafety Commissioner. Balancing risk and reward: Parenting in the digital world. [Official report page](https://www.esafety.gov.au/research/the-online-experiences-of-children-in-australia/balancing-risk-and-reward-parenting-in-the-digital-world). — 디지털 생활에서 부모와 아이의 정보 및 관점 차이.
- **[R25]** Friedman, B., & Hendry, D. G. Envisioning Cards: A Value Sensitive Design Toolkit (2nd ed.). [VSD Lab](https://vsdesign.org/toolkits/envisioningcards/). — 시간, 이해관계자, 가치 및 확산 범위를 고려한 미래 탐색.
- **[R26]** Risko, E. F., & Gilbert, S. J. (2016). Cognitive offloading. Trends in Cognitive Sciences, 20(9), 676–688. [DOI](https://doi.org/10.1016/j.tics.2016.07.002). — 인지적 부담을 외부에 분산하는 행동과 그 결과.
- **[R27]** Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist, 55(1), 68–78. [PubMed](https://pubmed.ncbi.nlm.nih.gov/11392867/). — 자율성·유능감·관계성.
- **[R28]** Livingstone, S., & Helsper, E. J. (2008). Parental mediation of children's Internet use. Journal of Broadcasting & Electronic Media, 52(4). [DOI](https://doi.org/10.1080/08838150802437396). — 부모의 디지털 사용 중재 전략.
- **[R29]** Long, D., & Magerko, B. (2020). What is AI literacy? Competencies and design considerations. CHI 2020. [DOI](https://doi.org/10.1145/3313831.3376727). — AI에 대한 비판적 이해와 상호작용 역량.

---

**Maintaining this document:** 모델·분류 버전·발달 프로파일·후보 선택 정책·검증 규칙이 변경되면 관련 코드와 이 문서의 구현 설명을 함께 갱신한다. 문헌의 이론적 타당성, 현재 코드의 구현 여부, 실증 평가 결과를 항상 별도로 기록한다.
