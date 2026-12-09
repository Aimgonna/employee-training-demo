# 직원 교육 데모

[aimgonna](https://aimgonna.com)의 직원 교육 데모를 독립적으로 실행할 수 있는 소스입니다. 자료 선택부터 교육 초안 제작, 과정 관리, 직원 학습, 관리자 진행 확인까지 이어집니다.

[온라인 데모](https://aimgonna.com/outsourcing/onboarding/try) · [직접 사용할 프롬프트](https://aimgonna.com/outsourcing/onboarding#guide) · [English](README.md)

## 로컬 실행

Node.js **22.18 이상**과 npm이 필요합니다. API 키나 환경변수 설정은 필요하지 않습니다.

```sh
git clone https://github.com/Aimgonna/employee-training-demo.git
cd employee-training-demo
npm ci
npm run dev
```

[localhost:3000](http://localhost:3000)을 엽니다. 3000번 포트를 쓰고 있다면 `npm run dev -- --port 3102`로 실행할 수 있습니다.

- `/`: 단계별 안내와 데스크톱·휴대폰 미리보기.
- `/preview`: 교육 앱만 실행하는 화면.
- `/preview#/courses`, `/preview#/learn`, `/preview#/team`: 과정 관리, 직원 학습, 관리자 화면 바로가기.

## 체험 흐름

1. 샘플 자료를 선택하고 교육 목표와 구성을 정한 뒤 초안을 검토합니다.
2. 초안을 과정으로 저장하고, 수업·퀴즈를 편집해 게시합니다.
3. **My training**에서 수업과 퀴즈를 진행하고 완료 결과를 확인합니다.
4. **Team readiness**에서 가상 직원의 상태를 필터링하고 직접 진행한 학습 결과를 확인합니다.

안내 메뉴에서 원하는 화면으로 바로 이동할 수 있습니다. **Reset sample**을 누르면 초기 샘플로 돌아갑니다.

## 데모의 범위와 데이터

회사·직원·정책·교육 과정은 모두 가상 데이터입니다. 교육 초안은 준비된 자료와 규칙으로 만들며 **실제 AI 모델을 호출하지 않습니다**. 실제 파일 업로드, 인증, 직원별 배정, 여러 사용자가 함께 쓰는 서버는 구현되어 있지 않습니다.

과정 편집과 학습 결과는 브라우저의 `localStorage`, 초안과 탐색 상태는 `sessionStorage`에 저장됩니다. 다른 기기나 브라우저와 공유되지 않으며, 초기화하거나 브라우저 데이터를 지우면 변경 내용이 사라집니다.

분석 수집·문의 전송·원격 AI 호출 코드는 포함하지 않습니다. 글꼴은 개발·빌드 시 Next.js가 받아 앱에서 제공하므로, 패키지 설치와 첫 글꼴 빌드에는 인터넷 연결이 필요합니다.

## 수정할 위치

| 수정 대상 | 파일 |
| --- | --- |
| 원본 문서·학습 목표·초안 규칙 | `lib/onboarding/model.ts` |
| 빈 프롬프트와 완성 예시 | `lib/onboarding/prompts.ts` |
| 초기 과정과 과정 템플릿 | `lib/onboarding/workspace/courses.ts` |
| 가상 직원과 지점 | `lib/onboarding/workspace/team.ts` |
| 데모 안내·화면 그룹 | `lib/onboarding/walkthrough.ts` |
| 교육 제작 UI | `components/Demos/OnboardingDemo.tsx` |
| 과정 관리·직원 학습·관리자 UI | `components/Demos/CourseWorkspace/` |
| 교육 앱 디자인 토큰 | `components/Demos/_training-tokens.scss` |

Next.js·React·TypeScript·Sass를 사용합니다. 안내 화면은 `/preview`를 iframe으로 표시하고, 출처를 확인한 메시지로 화면 이동과 상태를 동기화합니다. 실제 AI를 연결하려면 서버에서 API 키를 관리하고 준비된 초안 생성 부분을 자체 백엔드로 바꾸면 됩니다.

## 검증과 운영 빌드

```sh
npm test
npm run lint
npm run build
npm start
```

자료·목표의 일관성, 저장된 과정, 학습 진행과 화면 이동을 테스트합니다. `npm start`는 빌드된 앱을 3000번 포트에서 실행합니다.

## 라이선스

[MIT 라이선스](LICENSE)로 공개합니다. 저작권·라이선스 고지를 유지하면 수정·재배포·상업적 이용이 가능합니다.

회사 자료와 도구에 연결하는 구현이 필요하면 [aimgonna에 문의](https://aimgonna.com/outsourcing/onboarding#inquiry)할 수 있습니다.
