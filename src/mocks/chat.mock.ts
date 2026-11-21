import dayjs from 'dayjs';
import { ChatConversation, HRDocument, SourceCitation, SupportedLanguage } from '../types';

export const SUGGESTED_QUESTIONS: string[] = [
  'How many annual leaves am I entitled to?',
  'What is the work-from-home policy?',
  'How do I apply for sick leave?',
  "What is the company's notice period?",
  'What are the medical insurance benefits?',
];

export const HR_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: '2026 Annual Leave Carry-Forward Reminder',
    date: 'Nov 19, 2026',
    category: 'Leave & Attendance',
    summary:
      'Review your remaining PTO balance before December 20. Up to 8 illustrative unused days roll over automatically.',
  },
  {
    id: 'ann-2',
    title: 'Updated Hybrid Anchor Day Guidelines Live',
    date: 'Nov 12, 2026',
    category: 'Remote & Hybrid Work',
    summary:
      'Version 1.6 of the Hybrid & Remote Work Guidelines is now published and searchable in the AI HR Assistant.',
  },
  {
    id: 'ann-3',
    title: 'Preventive Health Checkup Booking Window',
    date: 'Nov 04, 2026',
    category: 'Health & Benefits',
    summary:
      'Eligible full-time employees can schedule annual preventive checkups through the benefits partner portal.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How do I check my remaining annual leave balance?',
    category: 'Leave & Attendance',
    prompt: 'How many annual leaves am I entitled to?',
  },
  {
    question: 'Do I need a doctor note for a 1-day sick leave?',
    category: 'Leave & Attendance',
    prompt: 'How do I apply for sick leave?',
  },
  {
    question: 'How many days per week are in-office under hybrid rules?',
    category: 'Remote & Hybrid Work',
    prompt: 'What is the work-from-home policy?',
  },
  {
    question: 'Are spouses and dependents included in medical insurance?',
    category: 'Health & Benefits',
    prompt: 'What are the medical insurance benefits?',
  },
];

const now = dayjs();

export const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-101',
    title: 'Annual leave entitlement & carry-forward',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    language: 'English',
    category: 'Leave & Attendance',
    updatedAt: now.subtract(42, 'minute').toISOString(),
    messages: [
      {
        id: 'msg-1',
        sender: 'employee',
        content: 'How many annual leaves am I entitled to?',
        timestamp: now.subtract(44, 'minute').toISOString(),
        language: 'English',
      },
      {
        id: 'msg-2',
        sender: 'assistant',
        content:
          'According to the illustrative company leave policy, eligible full-time employees accrue 22 working days of annual leave per calendar year on a monthly pro-rata basis. Up to 8 unused days may be carried forward into the following year, subject to approval guidelines.',
        timestamp: now.subtract(42, 'minute').toISOString(),
        language: 'English',
        isIllustrative: true,
        feedback: 'helpful',
        source: {
          documentId: 'doc-101',
          documentName: 'Leave_Policy_2026.pdf',
          version: '2.0',
          page: 4,
          section: 'Annual Leave',
          excerpt:
            'Eligible full-time employees accrue 22 working days of Annual Leave per calendar year on a monthly pro-rata basis. Leave requests of 3 or more consecutive days should be submitted at least 7 days in advance.',
        },
      },
    ],
  },
  {
    id: 'conv-102',
    title: 'Hybrid work-from-home anchor days',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    language: 'English',
    category: 'Remote & Hybrid Work',
    updatedAt: now.subtract(1, 'day').hour(15).minute(20).toISOString(),
    messages: [
      {
        id: 'msg-3',
        sender: 'employee',
        content: 'What is the work-from-home policy?',
        timestamp: now.subtract(1, 'day').hour(15).minute(18).toISOString(),
        language: 'English',
      },
      {
        id: 'msg-4',
        sender: 'assistant',
        content:
          'Under the illustrative Hybrid & Remote Work Guidelines, hybrid team members collaborate in-office 2 anchor days per week (typically Tuesday and Thursday) and may work remotely on remaining days. Up to 4 weeks per year of temporary domestic remote work may be requested with 2 weeks advance notice.',
        timestamp: now.subtract(1, 'day').hour(15).minute(20).toISOString(),
        language: 'English',
        isIllustrative: true,
        feedback: 'helpful',
        source: {
          documentId: 'doc-102',
          documentName: 'Hybrid_Remote_Work_Guidelines.pdf',
          version: '1.6',
          page: 3,
          section: 'Hybrid Schedule & WFH Eligibility',
          excerpt:
            'Hybrid employees collaborate in-office 2 anchor days per week (typically Tuesday and Thursday) and may work remotely on remaining days.',
        },
      },
    ],
  },
  {
    id: 'conv-103',
    title: 'Medical insurance coverage for family',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    language: 'English',
    category: 'Health & Benefits',
    updatedAt: now.subtract(3, 'day').hour(11).minute(10).toISOString(),
    messages: [
      {
        id: 'msg-5',
        sender: 'employee',
        content: 'What are the medical insurance benefits?',
        timestamp: now.subtract(3, 'day').hour(11).minute(8).toISOString(),
        language: 'English',
      },
      {
        id: 'msg-6',
        sender: 'assistant',
        content:
          'In the illustrative 2026 Health Benefits guide, full-time employees are enrolled from Day 1 in the group medical plan covering themselves, a spouse/partner, and up to two dependents, including cashless hospitalization, annual preventive checkups, and a wellness allowance.',
        timestamp: now.subtract(3, 'day').hour(11).minute(10).toISOString(),
        language: 'English',
        isIllustrative: true,
        feedback: null,
        source: {
          documentId: 'doc-103',
          documentName: 'Employee_Health_Benefits_2026.pdf',
          version: '3.1',
          page: 6,
          section: 'Medical Insurance Coverage',
          excerpt:
            'Full-time employees are enrolled from Day 1 in the comprehensive group medical plan covering employee, spouse/partner, and up to two dependents.',
        },
      },
    ],
  },
  {
    id: 'conv-104',
    title: 'Sick leave application steps',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    language: 'Hindi',
    category: 'Leave & Attendance',
    updatedAt: now.subtract(5, 'day').hour(9).minute(45).toISOString(),
    messages: [
      {
        id: 'msg-7',
        sender: 'employee',
        content: 'How do I apply for sick leave?',
        timestamp: now.subtract(5, 'day').hour(9).minute(43).toISOString(),
        language: 'Hindi',
      },
      {
        id: 'msg-8',
        sender: 'assistant',
        content:
          'उदाहरण कंपनी छुट्टी नीति के अनुसार, कर्मचारियों को प्रति वर्ष 12 दिन की सवेतन बीमारी की छुट्टी (Sick Leave) मिलती है। अपनी शिफ्ट शुरू होने से पहले अपने रिपोर्टिंग मैनेजर को सूचित करें। लगातार 2 कार्यदिवसों से अधिक अनुपस्थिति पर ही मेडिकल सर्टिफिकेट की आवश्यकता होती है।',
        timestamp: now.subtract(5, 'day').hour(9).minute(45).toISOString(),
        language: 'Hindi',
        isIllustrative: true,
        feedback: 'helpful',
        source: {
          documentId: 'doc-101',
          documentName: 'Leave_Policy_2026.pdf',
          version: '2.0',
          page: 7,
          section: 'Sick & Wellness Leave',
          excerpt:
            'Employees receive 12 days of paid Sick Leave annually. Notify your reporting manager before the start of your shift. A medical certificate is requested only for absences exceeding 2 consecutive working days.',
        },
      },
    ],
  },
];

interface MockPolicyTopic {
  keywords: string[];
  docId: string;
  page: number;
  section: string;
  answers: Record<SupportedLanguage, string>;
}

const POLICY_TOPICS: MockPolicyTopic[] = [
  {
    keywords: ['annual', 'vacation', 'pto', 'entitled', 'carry', 'holidays'],
    docId: 'doc-101',
    page: 4,
    section: 'Annual Leave',
    answers: {
      English:
        'According to the illustrative company leave policy, employees can apply for annual leave subject to eligibility and manager approval. Full-time team members accrue 22 working days per calendar year on a monthly pro-rata basis, with up to 8 unused days eligible for carry-forward.',
      Hindi:
        'उदाहरण कंपनी छुट्टी नीति के अनुसार, पात्र पूर्णकालिक कर्मचारियों को प्रति वर्ष 22 कार्यदिवसों की वार्षिक छुट्टी (Annual Leave) मासिक आधार पर मिलती है। 3 या अधिक लगातार दिनों के लिए कम से कम 7 दिन पहले पोर्टल पर आवेदन करें। अधिकतम 8 दिन अगले वर्ष में कैरी-फॉरवर्ड किए जा सकते हैं।',
      Kannada:
        'ಮಾದರಿ ಕಂಪನಿಯ ರಜಾ ನೀತಿಯ ಪ್ರಕಾರ, ಅರ್ಹ ಪೂರ್ಣಾವಧಿ ಉದ್ಯೋಗಿಗಳು ಪ್ರತಿ ಕ್ಯಾಲೆಂಡರ್ ವರ್ಷಕ್ಕೆ 22 ಕೆಲಸದ ದಿನಗಳ ವಾರ್ಷಿಕ ರಜೆಯನ್ನು (Annual Leave) ತಿಂಗಳ ಅನುಪಾತದಲ್ಲಿ ಪಡೆಯುತ್ತಾರೆ. 3 ಅಥವಾ ಹೆಚ್ಚು ದಿನಗಳ ರಜೆಗೆ ಕನಿಷ್ಠ 7 ದಿನಗಳ ಮುಂಚಿತವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು ಮತ್ತು ಗರಿಷ್ಠ 8 ದಿನಗಳನ್ನು ಮುಂದಿನ ವರ್ಷಕ್ಕೆ ಮುಂದುವರಿಸಬಹುದು.',
    },
  },
  {
    keywords: ['sick', 'medical leave', 'doctor', 'unwell', 'ill'],
    docId: 'doc-101',
    page: 7,
    section: 'Sick & Wellness Leave',
    answers: {
      English:
        'Under the illustrative Leave Policy, employees receive 12 paid Sick Leave days each year. Inform your reporting manager before your shift begins and log the absence in the HR portal. A medical certificate is only requested when sick leave exceeds 2 consecutive working days.',
      Hindi:
        'उदाहरण छुट्टी नीति के अंतर्गत, कर्मचारियों को प्रति वर्ष 12 सवेतन बीमारी की छुट्टियाँ (Sick Leave) मिलती हैं। शिफ्ट शुरू होने से पहले मैनेजर को सूचित करें और HR पोर्टल में दर्ज करें। 2 लगातार कार्यदिवसों से अधिक होने पर ही मेडिकल सर्टिफिकेट आवश्यक है।',
      Kannada:
        'ಮಾದರಿ ರಜಾ ನೀತಿಯ ಪ್ರಕಾರ, ಉದ್ಯೋಗಿಗಳಿಗೆ ಪ್ರತಿ ವರ್ಷ 12 ವೇತನ ಸಹಿತ ಅನಾರೋಗ್ಯ ರಜೆಗಳು (Sick Leave) ಲಭ್ಯವಿವೆ. ಶಿಫ್ಟ್ ಪ್ರಾರಂಭವಾಗುವ ಮೊದಲು ನಿಮ್ಮ ಮ್ಯಾನೇಜರ್‌ಗೆ ತಿಳಿಸಿ ಮತ್ತು HR ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿ. ಸತತ 2 ಕೆಲಸದ ದಿನಗಳಿಗಿಂತ ಹೆಚ್ಚಿನ ರಜೆಗೆ ಮಾತ್ರ ವೈದ್ಯಕೀಯ ಪ್ರಮಾಣಪತ್ರ ಅಗತ್ಯ.',
    },
  },
  {
    keywords: ['work-from-home', 'wfh', 'remote', 'hybrid', 'office', 'anchor'],
    docId: 'doc-102',
    page: 3,
    section: 'Hybrid Schedule & WFH Eligibility',
    answers: {
      English:
        'Based on the illustrative Hybrid & Remote Work Guidelines, hybrid team members work in-office 2 anchor days per week (typically Tuesday and Thursday) and remotely on other days. Up to 4 weeks of temporary domestic remote work per year can be requested 2 weeks in advance.',
      Hindi:
        'उदाहरण हाइब्रिड एवं रिमोट वर्क दिशानिर्देशों के अनुसार, हाइब्रिड कर्मचारी सप्ताह में 2 एंकर दिन (आमतौर पर मंगलवार और गुरुवार) कार्यालय से और शेष दिन घर से काम कर सकते हैं। वर्ष में अधिकतम 4 सप्ताह के अस्थायी रिमोट कार्य के लिए 2 सप्ताह पहले अनुरोध किया जा सकता है।',
      Kannada:
        'ಮಾದರಿ ಹೈಬ್ರಿಡ್ ಮತ್ತು ರಿಮೋಟ್ ವರ್ಕ್ ಮಾರ್ಗಸೂಚಿಗಳ ಪ್ರಕಾರ, ಹೈಬ್ರಿಡ್ ಉದ್ಯೋಗಿಗಳು ವಾರದಲ್ಲಿ 2 ಆಂಕರ್ ದಿನಗಳು (ಸಾಮಾನ್ಯವಾಗಿ ಮಂಗಳವಾರ ಮತ್ತು ಗುರುವಾರ) ಕಚೇರಿಯಿಂದ ಹಾಗೂ ಉಳಿದ ದಿನಗಳಲ್ಲಿ ಮನೆಯಿಂದ ಕೆಲಸ ಮಾಡಬಹುದು. ವರ್ಷಕ್ಕೆ ಗರಿಷ್ಠ 4 ವಾರಗಳ ತಾತ್ಕಾಲಿಕ ರಿಮೋಟ್ ಕೆಲಸಕ್ಕೆ 2 ವಾರ ಮುಂಚಿತವಾಗಿ ವಿನಂತಿಸಬಹುದು.',
    },
  },
  {
    keywords: ['notice', 'resign', 'resignation', 'exit', 'probation', 'separation'],
    docId: 'doc-104',
    page: 2,
    section: 'Standard Notice Period',
    answers: {
      English:
        'Per the illustrative Separation & Notice Period Policy, the notice period is 15 calendar days during the 90-day probation window. After confirmation, the standard notice period is 60 calendar days for individual contributors and 90 calendar days for leadership roles.',
      Hindi:
        'उदाहरण सेपरेशन एवं नोटिस पीरियड नीति के अनुसार, 90-दिवसीय प्रोबेशन अवधि के दौरान नोटिस पीरियड 15 कैलेंडर दिन है। कन्फर्मेशन के बाद सामान्य भूमिकाओं के लिए 60 दिन और लीडरशिप भूमिकाओं के लिए 90 कैलेंडर दिन का नोटिस पीरियड लागू होता है।',
      Kannada:
        'ಮಾದರಿ ನಿರ್ಗಮನ ಮತ್ತು ನೋಟಿಸ್ ಅವಧಿ ನೀತಿಯ ಪ್ರಕಾರ, 90 ದಿನಗಳ ಪ್ರೊಬೇಷನ್ ಅವಧಿಯಲ್ಲಿ ನೋಟಿಸ್ ಅವಧಿ 15 ಕ್ಯಾಲೆಂಡರ್ ದಿನಗಳಾಗಿರುತ್ತದೆ. ದೃಢೀಕರಣದ ನಂತರ, ಸಾಮಾನ್ಯ ಹುದ್ದೆಗಳಿಗೆ 60 ದಿನಗಳು ಮತ್ತು ನಾಯಕತ್ವದ ಹುದ್ದೆಗಳಿಗೆ 90 ದಿನಗಳ ನೋಟಿಸ್ ಅವಧಿ ಅನ್ವಯಿಸುತ್ತದೆ.',
    },
  },
  {
    keywords: ['insurance', 'health', 'medical', 'dental', 'dependent', 'benefits', 'wellness'],
    docId: 'doc-103',
    page: 6,
    section: 'Medical Insurance Coverage',
    answers: {
      English:
        'According to the illustrative 2026 Employee Health Benefits guide, full-time employees are covered from Day 1 along with a spouse/partner and up to two dependents. Coverage includes cashless hospitalization, annual preventive health checkups, and an annual wellness allowance.',
      Hindi:
        'उदाहरण 2026 कर्मचारी स्वास्थ्य लाभ गाइड के अनुसार, पूर्णकालिक कर्मचारी पहले दिन से ही समूह चिकित्सा बीमा में शामिल होते हैं, जिसमें जीवनसाथी और अधिकतम दो आश्रित शामिल हैं। इसमें कैशलेस हॉस्पिटलाइज़ेशन, वार्षिक स्वास्थ्य जांच और वेलनेस भत्ता शामिल है।',
      Kannada:
        'ಮಾದರಿ 2026 ಉದ್ಯೋಗಿ ಆರೋಗ್ಯ ಸೌಲಭ್ಯಗಳ ಮಾರ್ಗದರ್ಶಿಯ ಪ್ರಕಾರ, ಪೂರ್ಣಾವಧಿ ಉದ್ಯೋಗಿಗಳು ಮೊದಲ ದಿನದಿಂದಲೇ ಗುಂಪು ವೈದ್ಯಕೀಯ ವಿಮೆಗೆ ಒಳಪಡುತ್ತಾರೆ. ಇದರಲ್ಲಿ ಸಂಗಾತಿ ಮತ್ತು ಗರಿಷ್ಠ ಇಬ್ಬರು ಅವಲಂಬಿತರು, ನಗದುರಹಿತ ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ ಹಾಗೂ ವಾರ್ಷಿಕ ಆರೋಗ್ಯ ತಪಾಸಣೆ ಸೇರಿವೆ.',
    },
  },
  {
    keywords: ['conduct', 'ai', 'confidential', 'ethics', 'pii', 'security'],
    docId: 'doc-107',
    page: 5,
    section: 'Confidentiality & AI Tools',
    answers: {
      English:
        'Under the illustrative Workplace Code of Conduct, employees should only use approved internal AI assistants when reviewing HR or operational documents and must never share confidential records or customer PII with unapproved external tools.',
      Hindi:
        'उदाहरण कार्यस्थल आचार संहिता के अनुसार, आंतरिक दस्तावेज़ों की समीक्षा करते समय केवल स्वीकृत कंपनी AI टूल्स का उपयोग करें और गोपनीय जानकारी बाहरी अनधिकृत टूल्स में साझा न करें।',
      Kannada:
        'ಮಾದರಿ ಕಾರ್ಯಸ್ಥಳ ನೀತಿ ಸಂಹಿತೆಯ ಪ್ರಕಾರ, ಆಂತರಿಕ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುವಾಗ ಅನುಮೋದಿತ ಕಂಪನಿ AI ಸಾಧನಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ ಮತ್ತು ಗೌಪ್ಯ ಮಾಹಿತಿಯನ್ನು ಹೊರಗಿನ ಅನಧಿಕೃತ ಸಾಧನಗಳಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
    },
  },
];

export function generateMockAIResponse(
  question: string,
  language: SupportedLanguage,
  publishedDocs: HRDocument[]
): { content: string; source?: SourceCitation } {
  const q = question.toLowerCase();

  for (const topic of POLICY_TOPICS) {
    if (topic.keywords.some((kw) => q.includes(kw))) {
      const matchedDoc = publishedDocs.find(
        (d) => d.id === topic.docId && d.status === 'PUBLISHED'
      );
      if (matchedDoc) {
        const samplePage =
          matchedDoc.samplePages.find((p) => p.pageNumber === topic.page) ??
          matchedDoc.samplePages[0];
        return {
          content: topic.answers[language],
          source: {
            documentId: matchedDoc.id,
            documentName: matchedDoc.name,
            version: matchedDoc.version,
            page: samplePage?.pageNumber ?? topic.page,
            section: samplePage?.section ?? topic.section,
            excerpt:
              samplePage?.content ??
              'Illustrative policy excerpt from published HR knowledge base.',
          },
        };
      }
    }
  }

  // Fallback check against any newly published document by title/tags
  const customDoc = publishedDocs.find(
    (d) =>
      d.status === 'PUBLISHED' &&
      (d.tags.some((t) => q.includes(t.toLowerCase())) ||
        q.includes(d.category.toLowerCase().split(' ')[0]))
  );

  if (customDoc) {
    const page = customDoc.samplePages[0];
    const genericByLang: Record<SupportedLanguage, string> = {
      English: `Based on the illustrative published document "${customDoc.name}" (v${customDoc.version}), here is the relevant policy guidance: ${page?.content ?? customDoc.description}`,
      Hindi: `प्रकाशित उदाहरण दस्तावेज़ "${customDoc.name}" (संस्करण ${customDoc.version}) के अनुसार, संबंधित नीति विवरण यह है: ${page?.content ?? customDoc.description}`,
      Kannada: `ಪ್ರಕಟಿತ ಮಾದರಿ ದಾಖಲೆ "${customDoc.name}" (ಆವೃತ್ತಿ ${customDoc.version}) ಪ್ರಕಾರ ಸಂಬಂಧಿತ ನೀತಿ ಮಾರ್ಗದರ್ಶನ ಇಲ್ಲಿದೆ: ${page?.content ?? customDoc.description}`,
    };
    return {
      content: genericByLang[language],
      source: {
        documentId: customDoc.id,
        documentName: customDoc.name,
        version: customDoc.version,
        page: page?.pageNumber ?? 1,
        section: page?.section ?? 'Policy Summary',
        excerpt: page?.content ?? customDoc.description,
      },
    };
  }

  const fallbackByLang: Record<SupportedLanguage, string> = {
    English:
      'I could not find an approved, published policy document directly answering that specific question in our illustrative knowledge base. Draft or pending policies remain hidden until HR approval. You can raise an HR Support Ticket for personalized guidance from People Operations.',
    Hindi:
      'हमारी प्रकाशित उदाहरण नीति पुस्तिका में इस विशिष्ट प्रश्न का सीधा उत्तर नहीं मिला। स्वीकृति की प्रतीक्षा में मौजूद ड्राफ्ट नीतियाँ अभी खोज योग्य नहीं हैं। व्यक्तिगत सहायता के लिए कृपया HR सपोर्ट टिकट बनाएं।',
    Kannada:
      'ನಮ್ಮ ಪ್ರಕಟಿತ ಮಾದರಿ ನೀತಿ ಸಂಗ್ರಹದಲ್ಲಿ ಈ ನಿರ್ದಿಷ್ಟ ಪ್ರಶ್ನೆಗೆ ನೇರ ಉತ್ತರ ಕಂಡುಬಂದಿಲ್ಲ. ಅನುಮೋದನೆಗೆ ಬಾಕಿ ಇರುವ ಕರಡು ನೀತಿಗಳು ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ. ವೈಯಕ್ತಿಕ ಸಹಾಯಕ್ಕಾಗಿ ದಯವಿಟ್ಟು HR ಬೆಂಬಲ ಟಿಕೆಟ್ ರಚಿಸಿ.',
  };

  return { content: fallbackByLang[language] };
}
