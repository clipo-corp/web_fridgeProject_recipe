import { publicationSettings } from "./publicationSettings";

// This notice covers the public website. App policies have a separate release.
export const websitePrivacy = {
  ko: {
    title: "웹사이트 개인정보 안내",
    description: "팔미에랩이 KeepCook 웹사이트 방문과 이메일 문의에 관한 개인정보를 어떻게 처리하는지 안내합니다.",
    effective: "시행일 2026년 12월 3일",
    scope: "이 안내는 KeepCook 웹사이트에 적용됩니다. KeepCook 앱의 개인정보 처리방침은 앱 출시 때 별도로 공개합니다.",
    sections: [
      {
        title: "사이트를 방문할 때",
        paragraphs: [
          "이 사이트에는 회원가입, 입력 폼, 결제 기능이 없습니다. 사이트에서는 쿠키나 방문 분석 도구를 사용하지 않습니다. 선택한 언어와 화면 테마는 브라우저의 로컬 저장소에 기억합니다.",
          "페이지를 열면 호스팅을 맡은 미국 Netlify, Inc.에 IP 주소 등 접속 정보가 전송됩니다. Netlify는 사이트를 제공하기 위해 이 접속 기록을 처리합니다.",
        ],
      },
      {
        title: "이메일로 문의할 때",
        paragraphs: [
          "문의 메일은 Cloudflare의 메일 수신 서버를 거칩니다. 팔미에랩은 보내신 이메일 주소와 내용을 문의에 답변하는 데에만 사용합니다.",
          `최종 메일 수신처: ${publicationSettings.inquiryMailbox.ko}`,
          `문의 메일 보관 기간: ${publicationSettings.inquiryRetention.ko}`,
          "팔미에랩은 개인정보를 제3자에게 제공하지 않습니다.",
        ],
      },
    ],
    operator: "운영자와 개인정보 문의",
    rights: "개인정보 열람, 정정, 삭제 또는 처리 정지를 원하시면 다음 주소로 문의해 주세요.",
  },
  en: {
    title: "Website privacy notice",
    description: "How Palmier Lab handles personal information when you visit the KeepCook website or contact us by email.",
    effective: "Effective December 3, 2026",
    scope: "This notice covers the KeepCook website. We will publish a separate privacy policy for the KeepCook app when it launches.",
    sections: [
      {
        title: "When you visit the site",
        paragraphs: [
          "This site has no account registration, forms or payments. We do not use cookies or visitor analytics tools. Your browser remembers your language and theme preferences in local storage.",
          "When you open a page, connection information such as your IP address is sent to our US hosting provider, Netlify, Inc. Netlify processes access logs to serve this site.",
        ],
      },
      {
        title: "When you email us",
        paragraphs: [
          "Incoming mail goes through Cloudflare’s mail servers. Palmier Lab uses your email address and message only to answer your inquiry.",
          `Final mailbox provider: ${publicationSettings.inquiryMailbox.en}`,
          `Inquiry retention period: ${publicationSettings.inquiryRetention.en}`,
          "Palmier Lab does not share personal information with third parties for their own use.",
        ],
      },
    ],
    operator: "Site operator and privacy contact",
    rights: "To request access to, correction or deletion of your personal information, or to ask us to stop processing it, email us at the address below.",
  },
} as const;
