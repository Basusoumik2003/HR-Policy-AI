import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  FileCheck2,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import governanceMeetingImg from '../assets/images/hr_clause_governance_meeting_1795284437885.jpg';
import heroStudioImg from '../assets/images/hr_clause_hero_studio_1795284437842.jpg';
import policyWorkspaceImg from '../assets/images/hr_clause_policy_workspace_1795284437708.jpg';
import { BrandLogo } from '../components/common/BrandLogo';
import { SupportedLanguage } from '../types';

interface SamplePolicyAnswer {
  id: string;
  label: string;
  question: Record<SupportedLanguage, string>;
  answer: Record<SupportedLanguage, string>;
  documentName: string;
  version: string;
  page: number;
  section: string;
}

const SAMPLE_POLICIES: SamplePolicyAnswer[] = [
  {
    id: 'leave',
    label: 'Annual Leave Carry-Forward',
    question: {
      English: 'How many unused annual leave days can I carry forward into next year?',
      Hindi: 'मैं अगले वर्ष में कितने अप्रयुक्त वार्षिक अवकाश दिन आगे ले जा सकता हूँ?',
      Kannada: 'ಮುಂದಿನ ವರ್ಷಕ್ಕೆ ನಾನು ಎಷ್ಟು ಬಳಸದ ವಾರ್ಷಿಕ ರಜೆ ದಿನಗಳನ್ನು ಕ್ಯಾರಿ ಫಾರ್ವರ್ಡ್ ಮಾಡಬಹುದು?',
    },
    answer: {
      English:
        'Full-time employees may carry forward up to 12 unused Earned Leave days into the next calendar year. Balances exceeding 12 days are automatically encashed in the January payroll cycle, while Sick Leave resets annually without carry-forward.',
      Hindi:
        'पूर्णकालिक कर्मचारी अगले कैलेंडर वर्ष में अधिकतम 12 अप्रयुक्त अर्जित अवकाश (Earned Leave) दिन आगे ले जा सकते हैं। 12 दिनों से अधिक शेष का भुगतान जनवरी के पेरोल चक्र में स्वतः कर दिया जाता है।',
      Kannada:
        'ಪೂರ್ಣಾವಧಿ ಉದ್ಯೋಗಿಗಳು ಮುಂದಿನ ಕ್ಯಾಲೆಂಡರ್ ವರ್ಷಕ್ಕೆ ಗರಿಷ್ಠ 12 ಬಳಸದ ಅರ್ಜಿತ ರಜೆ ದಿನಗಳನ್ನು ಕ್ಯಾರಿ ಫಾರ್ವರ್ಡ್ ಮಾಡಬಹುದು. 12 ದಿನಗಳಿಗಿಂತ ಹೆಚ್ಚಿರುವ ರಜೆಗಳನ್ನು ಜನವರಿ ವೇತನದಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಗದೀಕರಿಸಲಾಗುತ್ತದೆ.',
    },
    documentName: 'Leave_Policy_2026.pdf',
    version: '2.4',
    page: 4,
    section: 'Section 3.2 · Earned Leave Carry-Forward & Encashment',
  },
  {
    id: 'hybrid',
    label: 'Hybrid & Remote Work',
    question: {
      English: 'What is our hybrid office schedule and remote work allowance?',
      Hindi: 'हमारा हाइब्रिड ऑफिस शेड्यूल और रिमोट वर्क भत्ता क्या है?',
      Kannada: 'ನಮ್ಮ ಹೈಬ್ರಿಡ್ ಕಚೇರಿ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ರಿಮೋಟ್ ವರ್ಕ್ ಭತ್ಯೆ ಏನು?',
    },
    answer: {
      English:
        'Engineering, Product, and Operations teams work from an assigned hub 3 days per week (Tuesday through Thursday), with Monday and Friday flexible. Employees may also request up to 20 work-from-anywhere days per calendar year with manager sign-off.',
      Hindi:
        'इंजीनियरिंग, प्रोडक्ट और ऑपरेशंस टीमें सप्ताह में 3 दिन (मंगलवार से गुरुवार) कार्यालय से काम करती हैं, जबकि सोमवार और शुक्रवार लचीले हैं। कर्मचारी प्रबंधक की स्वीकृति से प्रति वर्ष 20 दिन कहीं से भी काम कर सकते हैं।',
      Kannada:
        'ಎಂಜಿನಿಯರಿಂಗ್, ಪ್ರಾಡಕ್ಟ್ ಮತ್ತು ಆಪರೇಷನ್ಸ್ ತಂಡಗಳು ವಾರಕ್ಕೆ 3 ದಿನ (ಮಂಗಳವಾರದಿಂದ ಗುರುವಾರ) ಕಚೇರಿಯಿಂದ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ. ಮ್ಯಾನೇಜರ್ ಅನುಮೋದನೆಯೊಂದಿಗೆ ವರ್ಷಕ್ಕೆ 20 ದಿನ ಎಲ್ಲಿಂದಲಾದರೂ ಕೆಲಸ ಮಾಡಬಹುದು.',
    },
    documentName: 'Hybrid_Work_Guidelines_2026.pdf',
    version: '1.8',
    page: 2,
    section: 'Section 2.1 · Core In-Office Days & Flex Window',
  },
  {
    id: 'parental',
    label: 'Parental Leave Benefits',
    question: {
      English: 'How much paid parental leave is offered to primary and secondary caregivers?',
      Hindi: 'प्राथमिक और द्वितीयक देखभालकर्ताओं को कितना सवेतन पैतृक अवकाश मिलता है?',
      Kannada: 'ಪ್ರಾಥಮಿಕ ಮತ್ತು ದ್ವಿತೀಯ ಪೋಷಕರಿಗೆ ಎಷ್ಟು ವೇತನ ಸಹಿತ ಪೋಷಕರ ರಜೆ ಲಭ್ಯವಿದೆ?',
    },
    answer: {
      English:
        'Primary caregivers receive 26 weeks of fully paid leave (including adoption and surrogacy), followed by a 4-week flexible ramp-back schedule. Secondary caregivers receive 4 weeks of fully paid leave usable within 12 months of birth or placement.',
      Hindi:
        'प्राथमिक देखभालकर्ताओं को 26 सप्ताह का पूर्ण सवेतन अवकाश और उसके बाद 4 सप्ताह का लचीला वापसी कार्यक्रम मिलता है। द्वितीयक देखभालकर्ताओं को 12 महीनों के भीतर उपयोग के लिए 4 सप्ताह का सवेतन अवकाश मिलता है।',
      Kannada:
        'ಪ್ರಾಥಮಿಕ ಪೋಷಕರಿಗೆ 26 ವಾರಗಳ ಪೂರ್ಣ ವೇತನ ಸಹಿತ ರಜೆ ಮತ್ತು 4 ವಾರಗಳ ಹೊಂದಿಕೊಳ್ಳುವ ಮರಳುವಿಕೆ ವೇಳಾಪಟ್ಟಿ ಲಭ್ಯವಿದೆ. ದ್ವಿತೀಯ ಪೋಷಕರಿಗೆ 12 ತಿಂಗಳೊಳಗೆ ಬಳಸಬಹುದಾದ 4 ವಾರಗಳ ವೇತನ ಸಹಿತ ರಜೆ ನೀಡಲಾಗುತ್ತದೆ.',
    },
    documentName: 'Parental_Benefits_Handbook.pdf',
    version: '3.1',
    page: 7,
    section: 'Section 4.1 · Caregiver Leave Entitlements',
  },
];

const LANGUAGES: { key: SupportedLanguage; native: string }[] = [
  { key: 'English', native: 'English' },
  { key: 'Hindi', native: 'हिन्दी' },
  { key: 'Kannada', native: 'ಕನ್ನಡ' },
];

const GOVERNANCE_STAGES = [
  { step: '01', name: 'Draft Upload', detail: 'PDF, DOCX, or TXT staged in private HR storage' },
  { step: '02', name: 'Clause Chunking', detail: 'Page and section references indexed automatically' },
  { step: '03', name: 'Approval Queue', detail: 'Legal and HR reviewers verify effective dates' },
  { step: '04', name: 'Published Live', detail: 'Searchable by employees with strict page citations' },
];

const PROOF_METRICS = [
  { value: '4.2 sec', label: 'Median cited policy answer across employee queries' },
  { value: '100%', label: 'Responses backed by approved document version & page' },
  { value: '68%', label: 'Drop in repetitive HR inbox tickets within 6 months' },
  { value: '3', label: 'Supported workplace languages: English, Hindi, Kannada' },
];

const TESTIMONIALS = [
  {
    quote:
      'Before HR Clause, our People Ops team answered the same leave and reimbursement questions 40 times a week. Now employees verify the exact handbook clause in seconds, and our specialists focus on complex cases.',
    author: 'Ananya Deshmukh',
    role: 'VP of People Operations',
    organization: 'Kaveri Precision Systems · 1,400 employees',
  },
  {
    quote:
      'Pre-approval search isolation was the requirement that convinced Legal. Draft revisions stay quarantined until signed off in the Approval Queue, and every change leaves an immutable audit trail.',
    author: 'Rohan Kulkarni',
    role: 'Head of HR Compliance & Policy',
    organization: 'Veridian Mobility Group · 2,800 employees',
  },
];

const PORTAL_SCOPES = [
  {
    index: '01.',
    role: 'Employee Portal',
    audience: 'All Staff · Self-Service',
    summary:
      'Ask HR questions in English, Hindi, or Kannada, inspect source page excerpts, revisit chat history, and track open HR support tickets.',
  },
  {
    index: '02.',
    role: 'HR Admin Console',
    audience: 'People Ops & Policy Managers',
    summary:
      'Upload policy revisions, review documents in the Approval Queue, resolve employee tickets with private internal notes, and audit answer feedback.',
  },
  {
    index: '03.',
    role: 'Super Admin Governance',
    audience: 'VP People Systems & IT',
    summary:
      'Configure role-based access control across modules, tune AI retrieval citation guardrails, and review organization-wide security audit logs.',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(SAMPLE_POLICIES[0].id);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('English');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const activePolicy =
    SAMPLE_POLICIES.find((p) => p.id === selectedTopicId) || SAMPLE_POLICIES[0];

  const markImageBroken = (key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-dvh bg-[#F5F8EF] text-[#101410] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#F5F8EF]/95 backdrop-blur-md border-b border-[#E3E9DD]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Mark */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-lg"
            aria-label="HR Clause Home"
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E5E61]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hover:text-[#08482D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="hover:text-[#08482D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('governance')}
              className="hover:text-[#08482D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Governance
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('portals')}
              className="hover:text-[#08482D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Portals
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA Action (+ Mobile Drawer Toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="min-h-10 px-5 py-2 rounded-full bg-[#08482D] hover:bg-[#0A5B39] active:scale-[0.985] text-white text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="md:hidden w-10 h-10 rounded-full border border-[#E3E9DD] bg-white text-[#101410] inline-flex items-center justify-center shrink-0"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Nav Menu */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#E3E9DD] bg-white px-4 py-3 grid grid-cols-1 gap-1"
          >
            {[
              { id: 'preview', label: 'Live Preview' },
              { id: 'capabilities', label: 'Capabilities' },
              { id: 'governance', label: 'Governance' },
              { id: 'portals', label: 'Portals' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#101410] hover:bg-[#F5F8EF] hover:text-[#08482D] transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* SECTION 1: HERO (Proposition + Dominant Architectural Anchor) */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-12 sm:pb-14 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Hero Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between gap-8"
            >
              <div className="space-y-4 sm:space-y-5">
                <p className="text-sm font-medium text-[#08482D]">
                  Enterprise HR Policy Assistant
                  <span aria-hidden="true" className="mx-2 text-[#9AA396]">
                    ·
                  </span>
                  <span className="text-[#5E5E61]">Single-Company Knowledge Portal</span>
                </p>

                <h1 className="font-display font-bold text-heading-landing text-[#101410] text-balance break-anywhere">
                  Every company policy, answered with its exact clause.
                </h1>

                <p className="text-base text-[#5E5E61] leading-relaxed max-w-xl">
                  Give employees clear, cited answers from approved HR handbooks in English, Hindi,
                  or Kannada—while People Ops controls every policy revision, approval gate, and
                  support ticket in one workspace.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="min-h-11 px-6 py-2.5 rounded-full bg-[#08482D] hover:bg-[#0A5B39] active:scale-[0.985] text-white text-sm font-medium transition-all duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Sign In to Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('preview')}
                    className="min-h-11 px-2 text-sm font-semibold text-[#08482D] hover:underline underline-offset-4 inline-flex items-center justify-center sm:justify-start gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Try the policy assistant below</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="font-note text-2xl text-[#08482D] -rotate-1 inline-block pt-1">
                  Grounded strictly in HR-approved PDFs — zero guesswork
                </p>
              </div>

              <div className="pt-6 border-t border-[#E3E9DD] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#5E5E61]">
                <span>Pre-approval search isolation</span>
                <span aria-hidden="true">·</span>
                <span>Page &amp; section citations</span>
                <span aria-hidden="true">·</span>
                <span>Employee &amp; Admin portals</span>
              </div>
            </motion.div>

            {/* Hero Architectural Visual Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.06 }}
              className="lg:col-span-6 min-h-72 sm:min-h-96"
            >
              <div className="relative w-full h-full min-h-72 sm:min-h-96 rounded-[14px] overflow-hidden border border-[#E3E9DD] bg-[#EAF2DF]">
                {!brokenImages.hero ? (
                  <img
                    src={heroStudioImg}
                    alt="Sunlit modern People Operations studio with natural oak desk, indoor greenery, and glass meeting room"
                    referrerPolicy="no-referrer"
                    onError={() => markImageBroken('hero')}
                    className="w-full h-full lg:h-full object-cover block"
                  />
                ) : (
                  <div className="w-full h-full min-h-72 flex flex-col items-center justify-center p-8 text-center bg-[#EAF2DF]">
                    <BookOpenCheck className="w-10 h-10 text-[#08482D] mb-3" />
                    <p className="font-display font-bold text-heading-md text-[#101410]">
                      HR Clause Knowledge Studio
                    </p>
                  </div>
                )}

                {/* Measured bottom contrast scrim for readable editorial caption */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101410]/85 via-[#101410]/45 to-transparent p-5 sm:p-6 text-white">
                  <p className="text-xs text-[#DAE7C7] font-medium">
                    Verified Policy Governance · Employee Self-Service
                  </p>
                  <p className="text-sm sm:text-base font-medium text-white mt-1 max-w-md leading-snug">
                    One source of truth connecting company handbooks, People Ops approvals, and
                    employee support.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FULL-WIDTH QUANTITATIVE PROOF STRIP */}
        <section
          aria-label="Platform outcomes"
          className="w-full border-y border-[#E3E9DD] bg-white"
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 lg:divide-x lg:divide-[#E3E9DD]">
              {PROOF_METRICS.map((metric, idx) => (
                <div key={metric.label} className={idx > 0 ? 'lg:pl-8' : undefined}>
                  <dt className="text-xs sm:text-sm text-[#5E5E61] leading-snug">{metric.label}</dt>
                  <dd className="font-display font-bold text-heading-kpi text-[#08482D] tabular-nums mt-1.5">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* SECTION 2: INTERACTIVE POLICY PREVIEW SANDBOX */}
        <section
          id="preview"
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-20"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#08482D] mb-1.5">Interactive Assistant Preview</p>
              <h2 className="font-display font-bold text-heading-page text-[#101410] text-balance">
                Inspect how HR Clause cites approved policies
              </h2>
            </div>
            <p className="text-sm text-[#5E5E61] max-w-md">
              Select a workplace policy topic and switch languages to preview real cited answers
              before signing in.
            </p>
          </div>

          <div className="bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-[#E3E9DD]">
            {/* Left Controls: Topic & Language Selectors */}
            <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#5E5E61] mb-2.5">
                    1. Choose a policy question
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {SAMPLE_POLICIES.map((topic) => {
                      const active = topic.id === activePolicy.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopicId(topic.id)}
                          className={`w-full text-left px-4 py-3 rounded-[10px] border text-sm font-medium transition-colors duration-150 flex items-center justify-between gap-3 ${
                            active
                              ? 'bg-[#EAF2DF] border-[#08482D] text-[#08482D]'
                              : 'bg-[#FAFBF7] border-[#E3E9DD] text-[#101410] hover:border-[#CFD9C6] hover:bg-[#F2F6EC]'
                          }`}
                        >
                          <span>{topic.label}</span>
                          {active && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#5E5E61] mb-2.5">
                    2. Switch response language
                  </p>
                  <div
                    role="group"
                    aria-label="Preview response language"
                    className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F8EF] border border-[#E3E9DD]"
                  >
                    {LANGUAGES.map((lang) => {
                      const active = selectedLanguage === lang.key;
                      return (
                        <button
                          key={lang.key}
                          type="button"
                          onClick={() => setSelectedLanguage(lang.key)}
                          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#08482D] text-white'
                              : 'text-[#5E5E61] hover:text-[#101410]'
                          }`}
                        >
                          {lang.native}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#EDF1E9] flex items-center justify-between gap-3">
                <span className="text-xs text-[#6F7570]">
                  Sign in to ask custom questions across all handbooks.
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-xs sm:text-sm font-semibold text-[#08482D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Output: Grounded Answer & Citation */}
            <div className="lg:col-span-7 p-5 sm:p-6 bg-[#FAFBF7] flex flex-col justify-between gap-6 border-t lg:border-t-0 border-[#E3E9DD]">
              <div className="space-y-5">
                <div className="pb-5 border-b border-[#E3E9DD]">
                  <p className="text-xs font-medium text-[#5E5E61] mb-1.5">
                    Employee Question · {selectedLanguage}
                  </p>
                  <p className="font-display font-bold text-heading-md text-[#101410]">
                    {activePolicy.question[selectedLanguage]}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#08482D] mb-2">
                    HR Clause Cited Response
                  </p>
                  <p className="text-sm sm:text-base text-[#101410] leading-relaxed">
                    {activePolicy.answer[selectedLanguage]}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E3E9DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#08482D] truncate">
                    {activePolicy.documentName}
                  </p>
                  <p className="text-xs text-[#5E5E61] mt-0.5 tabular-nums">
                    Version {activePolicy.version} · Page {activePolicy.page} ·{' '}
                    {activePolicy.section}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-xs font-semibold text-[#08482D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  Need human HR help? Raise ticket →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: CORE CAPABILITIES (Asymmetric Bento Grid) */}
        <section
          id="capabilities"
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 scroll-mt-20"
        >
          <div className="max-w-2xl mb-8">
            <p className="text-sm font-medium text-[#08482D] mb-1.5">Platform Capabilities</p>
            <h2 className="font-display font-bold text-heading-page text-[#101410] text-balance">
              Built for policy accuracy, not generic chat
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 01. Wide Spotlight Panel with Editorial Photography */}
            <article className="lg:col-span-7 bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]">
              <div className="p-5 sm:p-6 space-y-2.5">
                <p className="text-xs font-semibold text-[#08482D] tabular-nums">
                  01. Grounded Retrieval
                </p>
                <h3 className="font-display font-bold text-heading-lg text-[#101410]">
                  Multilingual answers pinned to the exact handbook page
                </h3>
                <p className="text-sm text-[#5E5E61] leading-relaxed max-w-xl">
                  Every assistant response links directly to the source PDF, version number, and
                  clause heading so employees never rely on outdated intranet folders or hearsay.
                </p>
              </div>
              <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                <div className="aspect-16/9 w-full rounded-[12px] overflow-hidden border border-[#E3E9DD] bg-[#EAF2DF]">
                  {!brokenImages.workspace ? (
                    <img
                      src={policyWorkspaceImg}
                      alt="Minimalist oak desk with neatly stacked sage and forest green policy handbooks in soft morning sunlight"
                      referrerPolicy="no-referrer"
                      onError={() => markImageBroken('workspace')}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#08482D]">
                      <FileCheck2 className="w-8 h-8" />
                    </div>
                  )}
                </div>
              </div>
            </article>

            {/* 02. Pre-Approval Staging Isolation */}
            <article className="lg:col-span-5 bg-white border border-[#E3E9DD] rounded-[14px] p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#08482D] tabular-nums">
                  02. Search Isolation
                </p>
                <h3 className="font-display font-bold text-heading-lg text-[#101410]">
                  Draft policies stay hidden until formally approved
                </h3>
                <p className="text-sm text-[#5E5E61] leading-relaxed">
                  Uploaded documents pass through automated staging and a mandatory HR Approval
                  Queue before entering employee search.
                </p>
              </div>

              <ol className="divide-y divide-[#EDF1E9] border-t border-[#EDF1E9]">
                {GOVERNANCE_STAGES.map((stage) => (
                  <li key={stage.step} className="py-3 first:pt-3 last:pb-0 flex items-start gap-3">
                    <span className="font-display font-bold text-sm text-[#08482D] tabular-nums shrink-0 mt-0.5">
                      {stage.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#101410]">{stage.name}</p>
                      <p className="text-xs text-[#5E5E61] mt-0.5 leading-relaxed">
                        {stage.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </article>

            {/* 03. Seamless HR Ticket Escalation */}
            <article className="lg:col-span-5 bg-white border border-[#E3E9DD] rounded-[14px] p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#08482D] tabular-nums">
                  03. Human Escalation
                </p>
                <h3 className="font-display font-bold text-heading-lg text-[#101410]">
                  Convert unanswered edge cases into tracked HR tickets
                </h3>
                <p className="text-sm text-[#5E5E61] leading-relaxed">
                  When a question falls outside published clauses or receives negative feedback,
                  employees and HR admins escalate it in one click with full conversation context.
                </p>
              </div>

              <dl className="divide-y divide-[#EDF1E9] border-t border-[#EDF1E9] text-sm">
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#5E5E61]">Ticket Routing</dt>
                  <dd className="font-medium text-[#101410] text-right">
                    Auto-assigned by HR category
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#5E5E61]">Internal Collaboration</dt>
                  <dd className="font-medium text-[#101410] text-right">
                    Private HR-only notes on timeline
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-[#5E5E61]">First-Response SLA</dt>
                  <dd className="font-medium text-[#08482D] tabular-nums text-right">
                    4 hours configurable default
                  </dd>
                </div>
              </dl>
            </article>

            {/* 04. Wide Governance & Audit Trail Panel */}
            <article className="lg:col-span-7 bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]">
              <div className="p-5 sm:p-6 space-y-2.5">
                <p className="text-xs font-semibold text-[#08482D] tabular-nums">
                  04. Enterprise Oversight
                </p>
                <h3 className="font-display font-bold text-heading-lg text-[#101410]">
                  Granular role permissions and complete audit trails
                </h3>
                <p className="text-sm sm:text-base text-[#5E5E61] leading-relaxed max-w-xl">
                  Separate Employee self-service, HR Admin operations, and Super Admin governance
                  with per-module RBAC switches, retrieval guardrail tuning, and logged approvals.
                </p>
              </div>
              <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                <div className="aspect-16/9 w-full rounded-[12px] overflow-hidden border border-[#E3E9DD] bg-[#EAF2DF]">
                  {!brokenImages.governance ? (
                    <img
                      src={governanceMeetingImg}
                      alt="Two HR compliance leaders reviewing structured policy handbooks across a sunlit oak conference table"
                      referrerPolicy="no-referrer"
                      onError={() => markImageBroken('governance')}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#08482D]">
                      <ShieldCheck className="w-8 h-8" />
                    </div>
                  )}
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* SECTION 4: GOVERNANCE PROOF & ATTRIBUTABLE TESTIMONIALS */}
        <section
          id="governance"
          className="w-full border-y border-[#E3E9DD] bg-white py-12 sm:py-16 scroll-mt-20"
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-medium text-[#08482D] mb-2">Customer Outcomes</p>
              <h2 className="font-display font-bold text-heading-page text-[#101410] text-balance">
                Trusted by People Ops and Compliance teams
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 lg:divide-x lg:divide-[#E3E9DD]">
              {TESTIMONIALS.map((item, idx) => (
                <figure
                  key={item.author}
                  className={`flex flex-col justify-between gap-6 ${
                    idx > 0 ? 'pt-8 border-t border-[#E3E9DD] lg:pt-0 lg:border-t-0 lg:pl-12' : ''
                  }`}
                >
                  <blockquote className="text-base sm:text-lg text-[#101410] leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="text-sm">
                    <p className="font-semibold text-[#101410]">{item.author}</p>
                    <p className="text-[#5E5E61] mt-0.5">
                      {item.role}
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      {item.organization}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: PORTALS OVERVIEW + FINAL CONVERSION */}
        <section
          id="portals"
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-20 space-y-10"
        >
          <div>
            <div className="max-w-2xl mb-6 sm:mb-8">
              <p className="text-sm font-medium text-[#08482D] mb-1.5">Three Tailored Experiences</p>
              <h2 className="font-display font-bold text-heading-page text-[#101410] text-balance">
                Explore every role in the interactive portal
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 border-t border-[#E3E9DD] pt-6 sm:pt-8">
              {PORTAL_SCOPES.map((portal) => (
                <div key={portal.role} className="space-y-2">
                  <p className="text-xs font-semibold text-[#08482D] tabular-nums">
                    {portal.index} {portal.audience}
                  </p>
                  <h3 className="font-display font-bold text-heading-md text-[#101410]">
                    {portal.role}
                  </h3>
                  <p className="text-sm text-[#5E5E61] leading-relaxed">{portal.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Forest Green Conversion Banner */}
          <div className="rounded-[16px] bg-[#08482D] text-[#F5F8EF] p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs sm:text-sm font-medium text-[#DAE7C7]">
                Interactive Workspace Demo · Employee, HR Admin &amp; Super Admin
              </p>
              <h2 className="font-display font-bold text-heading-page text-white text-balance">
                Ready to step inside HR Clause?
              </h2>
              <p className="text-sm text-[#E3E9DD] leading-relaxed">
                Proceed to the sign-in screen to test live policy citations, approve staged
                documents, manage HR tickets, and inspect RBAC audit controls.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="min-h-11 px-6 py-2.5 rounded-full bg-[#DAE7C7] hover:bg-[#EAF2DF] active:scale-[0.985] text-[#08482D] text-sm font-semibold transition-all duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="w-full border-t border-[#E3E9DD] bg-[#F5F8EF]">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <BrandLogo size="sm" />
            <p className="text-xs text-[#5E5E61]">
              © 2026 HR Clause · Enterprise HR Policy Assistant
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#5E5E61]">
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hover:text-[#08482D] transition-colors whitespace-nowrap"
            >
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="hover:text-[#08482D] transition-colors whitespace-nowrap"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('governance')}
              className="hover:text-[#08482D] transition-colors whitespace-nowrap"
            >
              Governance
            </button>
            <Link
              to="/login"
              className="font-medium text-[#08482D] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
