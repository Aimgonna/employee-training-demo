import type { Template } from "./courses.ts";
import type { Course } from "./types.ts";

/**
 * Korean copy of the sample courses and templates in courses.ts.
 * Same ids, same structure, so links, the team data and readiness work in either language.
 */

const welcome: Course = {
  id: "welcome",
  title: "Harbor & Pine에 오신 것을 환영해요",
  summary:
    "첫 주에 알아야 할 것: 우리가 누구인지, 손님을 어떻게 대하는지, 근무는 어떻게 돌아가는지.",
  audience: "모든 신입 직원",
  status: "published",
  origin: "sample",
  hue: 18,
  updated: "3일 전 수정",
  modules: [
    {
      id: "w1",
      title: "우리 이야기와 가치",
      lessons: [
        {
          id: "w1l1",
          title: "우리가 시작한 곳",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "Harbor & Pine은 페리 선착장 옆 작은 커피 카트 하나로 시작했어요. 지금은 카페 세 곳을 운영하지만 생각은 그대로예요. 좋은 커피를, 빠르게, 손님 이름을 기억하는 사람이 내는 것.",
            },
            {
              kind: "points",
              title: "우리가 중요하게 여기는 세 가지",
              items: [
                "손님이 먼저: 손님이 들어오면 10초 안에 반갑게 인사해요.",
                "쓰면서 치우기: 모든 자리는 언제든 손님을 맞을 수 있게 정리해 둬요.",
                "일찍 물어보기: 첫 주에 모든 걸 알 거라고 기대하는 사람은 없어요.",
              ],
            },
            {
              kind: "tip",
              text: '"파인 타임"은 오후 2시 재정비 시간을 말해요. 오후 손님이 몰리기 전에 채워 넣고 닦는 시간이에요.',
            },
          ],
        },
        {
          id: "w1l2",
          title: "손님을 대하는 법",
          minutes: 4,
          blocks: [
            {
              kind: "p",
              text: "손님 대부분은 어딘가로 가는 길에 들러요. 완벽한 라테 아트보다 친절하고 빠른 응대가 더 중요해요.",
            },
            {
              kind: "steps",
              title: "모든 주문에서, 매번",
              items: [
                "인사하고 눈을 맞춰요.",
                "주문을 다시 한번 말해 확인해요.",
                "음료를 건넬 때 이름을 또렷하게 불러요.",
                "감사 인사를 하고 다음 방문을 권해요.",
              ],
            },
            {
              kind: "tip",
              text: "문제가 생기면 먼저 다시 만들고 설명은 그다음에 해요. 음료를 다시 만들 때는 누구에게도 허락받을 필요가 없어요.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "w1q1",
          prompt:
            "우유를 스팀하는 중에 손님이 들어왔어요. 10초쯤 안에 무엇을 해야 할까요?",
          options: [
            "음료를 다 만든 뒤에 고개를 든다",
            "바빠도 반갑게 인사한다",
            "손님이 계산대에 올 때까지 기다린다",
            "동료에게 나중에 인사해 달라고 한다",
          ],
          answer: 1,
          explain:
            "손님이 먼저예요. 음료를 만드는 중이어도 10초쯤 안에 모든 손님에게 인사해요. 짧은 인사면 충분해요.",
        },
        {
          id: "w1q2",
          prompt: "손님이 음료가 잘못 나왔다고 해요. 가장 먼저 무엇을 하나요?",
          options: [
            "시프트 리더에게 허락을 구한다",
            "무슨 일이 있었는지 설명한다",
            "음료를 다시 만든다",
            "할인 코드를 준다",
          ],
          answer: 2,
          explain:
            "먼저 다시 만들고, 설명은 그다음이에요. 팀원 누구나 허락 없이 음료를 다시 만들 수 있어요.",
        },
      ],
    },
    {
      id: "w2",
      title: "첫 주 안내",
      lessons: [
        {
          id: "w2l1",
          title: "근무, 휴식, 출근 기록",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "다음 주 근무표는 매주 목요일에 올라와요. 출근 기록은 계산대가 아니라 뒷문 옆 태블릿에서 해요.",
            },
            {
              kind: "points",
              items: [
                "5시간이 넘는 근무에는 유급 휴식 10분과 식사 시간 30분이 있어요.",
                "근무 교대는 시프트 리더가 승인할 수 있게 스케줄 앱에서만 해요.",
                "늦을 것 같으면 근무 시작 전에 시프트 리더에게 문자를 보내요.",
              ],
            },
          ],
        },
        {
          id: "w2l2",
          title: "누구에게 물어볼까",
          minutes: 2,
          blocks: [
            {
              kind: "p",
              text: "근무 중에는 무엇이든 시프트 리더에게 먼저 물어봐요. 급여, 근무표 문제, 휴가는 매장 매니저가 맡아요.",
            },
            {
              kind: "tip",
              text: "첫 주 트레이너는 근무표 맨 위에 적혀 있어요. 처음 세 번의 근무는 트레이너를 따라다니며 배워요.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "w2q1",
          prompt: "출근 기록은 어디서 하나요?",
          options: [
            "아무 계산대에서",
            "뒷문 옆 태블릿에서",
            "스케줄 앱에서",
            "시프트 리더와 종이에",
          ],
          answer: 1,
          explain: "출근 기록은 계산대가 아니라 항상 뒷문 옆 태블릿에서 해요.",
        },
        {
          id: "w2q2",
          prompt: "동료와 토요일 근무를 바꾸고 싶어요. 어떻게 하나요?",
          options: [
            "둘이 합의하고 그냥 바꾼다",
            "매장 매니저에게 이메일을 보낸다",
            "스케줄 앱에서 교대를 요청한다",
            "게시된 근무표에 직접 적는다",
          ],
          answer: 2,
          explain: "시프트 리더가 승인할 수 있게 교대는 스케줄 앱으로 해요.",
        },
      ],
    },
    {
      id: "w3",
      title: "매장에서",
      lessons: [
        {
          id: "w3l1",
          title: "내 자리 점검표",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "첫 주문을 받기 전에 자리 점검표를 확인해요. 2분이면 끝나고, 바쁜 시간에 20분을 아껴 줘요.",
            },
            {
              kind: "steps",
              items: [
                "우유 피처는 헹궈서 드립 트레이에 둔다.",
                "컵, 뚜껑, 슬리브는 한 시간 쓸 만큼 채운다.",
                "소독액 통은 새로 갈고 4시간이 넘지 않게 한다.",
                "페이스트리 집게와 장갑은 손 닿는 곳에 둔다.",
              ],
            },
          ],
        },
      ],
      quiz: [
        {
          id: "w3q1",
          prompt: "소독액 통은 얼마나 지나면 갈아야 하나요?",
          options: ["1시간", "4시간", "근무 한 번 내내", "갈 필요 없다"],
          answer: 1,
          explain: "소독액 통은 적어도 4시간마다 갈아요.",
        },
      ],
    },
  ],
};

const safety: Course = {
  id: "food-safety",
  title: "식품 안전 기초",
  summary:
    "손 씻기, 온도, 알레르기: 바에서 일하기 전에 모든 팀원이 꼭 알아야 할 것.",
  audience: "바리스타와 베이커",
  status: "published",
  origin: "sample",
  hue: 152,
  updated: "지난주 수정",
  modules: [
    {
      id: "s1",
      title: "깨끗한 손, 깨끗한 자리",
      lessons: [
        {
          id: "s1l1",
          title: "제대로 손 씻기",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "따뜻한 물과 비누로 20초 이상 씻고 종이 타월로 말려요. 손 소독제로는 손 씻기를 대신할 수 없어요.",
            },
            {
              kind: "points",
              title: "이럴 때는 꼭 손을 씻어요",
              items: [
                "근무를 시작하거나 휴식에서 돌아왔을 때",
                "얼굴, 휴대폰, 머리카락을 만졌을 때",
                "쓰레기를 버리거나 날달걀을 만졌을 때",
              ],
            },
          ],
        },
      ],
      quiz: [
        {
          id: "s1q1",
          prompt: "손은 얼마나 오래 씻어야 하나요?",
          options: ["5초", "10초", "20초 이상", "깨끗해졌다고 느낄 때까지"],
          answer: 2,
          explain: "따뜻한 물과 비누로 20초 이상 씻어요.",
        },
      ],
    },
    {
      id: "s2",
      title: "온도 관리",
      lessons: [
        {
          id: "s2l1",
          title: "찬 음식은 차갑게",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "워크인 냉장고와 우유 냉장고는 41°F 이하여야 해요. 오픈할 때와 파인 타임에 두 온도를 확인하고 기록해요.",
            },
            {
              kind: "tip",
              text: "41°F를 넘으면 바로 시프트 리더에게 알리고 우유를 예비 냉장고로 옮겨요.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "s2q1",
          prompt: "우유 냉장고의 안전한 최고 온도는 몇 도인가요?",
          options: ["35°F", "41°F", "45°F", "50°F"],
          answer: 1,
          explain: "냉장 보관은 41°F 이하여야 해요.",
        },
      ],
    },
    {
      id: "s3",
      title: "알레르기",
      lessons: [
        {
          id: "s3l1",
          title: "알레르기 주문",
          minutes: 4,
          blocks: [
            {
              kind: "p",
              text: "손님이 알레르기를 말하면 시프트 리더에게 알리고 주문서에 ALLERGY라고 적어요.",
            },
            {
              kind: "steps",
              items: [
                "손을 씻고 장갑을 바꾼다.",
                "보라색 도마와 별도의 칼을 쓴다.",
                "재료 바인더를 확인한다. 절대 짐작하지 않는다.",
              ],
            },
          ],
        },
      ],
      quiz: [
        {
          id: "s3q1",
          prompt:
            "손님이 바나나 브레드에 견과류가 들었는지 묻는데 잘 모르겠어요. 어떻게 하나요?",
          options: [
            "아마 없을 거라고 말한다",
            "재료 바인더를 확인하거나 시프트 리더에게 묻는다",
            "골라내고 드시라고 한다",
            "할인을 해 준다",
          ],
          answer: 1,
          explain:
            "재료는 절대 짐작하지 않아요. 바인더를 확인하거나 시프트 리더에게 물어요.",
        },
      ],
    },
  ],
};

const opening: Course = {
  id: "opening-shift",
  title: "오픈 근무 점검표",
  summary: "뒷문을 열고 첫 손님을 맞기까지 해야 할 모든 것.",
  audience: "교육 중인 시프트 리더",
  status: "draft",
  origin: "template",
  hue: 212,
  updated: "어제 수정",
  modules: [
    {
      id: "o1",
      title: "문 열기 전",
      lessons: [
        {
          id: "o1l1",
          title: "머신과 냉장고",
          minutes: 3,
          blocks: [
            {
              kind: "p",
              text: "에스프레소 머신 두 대를 가장 먼저 켜요. 데우는 데 20분쯤 걸려요. 그다음 냉장고 온도를 확인하고 기록해요.",
            },
          ],
        },
      ],
      quiz: [
        {
          id: "o1q1",
          prompt: "오픈할 때 가장 먼저 켜는 것은?",
          options: [
            "음악",
            "에스프레소 머신 두 대",
            "페이스트리 진열장 조명",
            "계산대",
          ],
          answer: 1,
          explain: "에스프레소 머신은 데우는 데 20분쯤 걸려서 가장 먼저 켜요.",
        },
      ],
    },
  ],
};

export const SEED_COURSES_KO: Course[] = [welcome, safety, opening];

export const TEMPLATES_KO: Template[] = [
  {
    id: "t-welcome",
    title: "신입 환영 주간",
    blurb: "회사 이야기, 가치, 근무표, 누구에게 물어볼지.",
    audience: "모든 신입 직원",
    hue: 18,
    modules: [
      {
        title: "우리 이야기와 가치",
        lessons: ["우리가 시작한 곳", "서로에게 기대하는 것"],
      },
      { title: "첫 주 안내", lessons: ["근무표와 휴식", "누구에게 물어볼까"] },
    ],
  },
  {
    id: "t-safety",
    title: "안전과 규정 준수",
    blurb: "직원이 꼭 확인해야 하는 규정과 짧은 확인 퀴즈.",
    audience: "전체 직원",
    hue: 152,
    modules: [
      {
        title: "꼭 지켜야 할 규칙",
        lessons: ["이 규정이 있는 이유", "해야 할 일, 순서대로"],
      },
      {
        title: "문제가 생겼을 때",
        lessons: ["누구에게 알릴까", "무엇을 기록할까"],
      },
    ],
  },
  {
    id: "t-role",
    title: "직무 기술 점검표",
    blurb: "한 직무를 업무 하나씩 따라가며 익혀요.",
    audience: "특정 직무",
    hue: 212,
    modules: [
      { title: "시작하기 전에", lessons: ["도구와 준비"] },
      { title: "핵심 업무", lessons: ["업무 1", "업무 2"] },
      { title: "마무리", lessons: ["마감 점검표"] },
    ],
  },
  {
    id: "t-service",
    title: "고객 응대 기준",
    blurb: "인사, 음료 전달, 실수 바로잡기.",
    audience: "홀 직원",
    hue: 280,
    modules: [
      { title: "기본", lessons: ["첫인상", "모든 주문에서, 매번"] },
      { title: "어려운 순간", lessons: ["실수 바로잡기", "까다로운 손님"] },
    ],
  },
  {
    id: "t-manager",
    title: "매니저 교육",
    blurb: "오픈, 마감, 현금, 팀 관리의 기초.",
    audience: "시프트 리더",
    hue: 40,
    modules: [
      { title: "근무 운영", lessons: ["오픈", "마감"] },
      { title: "현금과 재고", lessons: ["서랍 현금 세기", "주간 발주"] },
      { title: "우리 팀", lessons: ["현장에서 코칭하기"] },
    ],
  },
];
