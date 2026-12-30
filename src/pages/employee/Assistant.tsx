import React, { useEffect, useMemo, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import {
  LifeBuoy,
  MessageSquarePlus,
  PanelLeft,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChatMessage } from '../../components/chat/ChatMessage';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { FormDialog } from '../../components/common/FormDialog';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { Loader } from '../../components/common/Loader';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { DocumentPreview } from '../../components/documents/DocumentPreview';
import { useApp } from '../../contexts/AppContext';
import { SUGGESTED_QUESTIONS } from '../../mocks/chat.mock';
import { chatService } from '../../services/chat.service';
import { ChatConversation, ChatMessage as ChatMessageType, SourceCitation } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';

interface LocationState {
  initialPrompt?: string;
  conversationId?: string;
}

export const AIAssistantPage: React.FC = () => {
  const {
    currentUser,
    language,
    setLanguage,
    documents,
    conversations,
    upsertConversation,
    setMessageFeedback,
    logEmployeeQuery,
    pushToast,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const locState = (location.state as LocationState | null) || null;

  const [activeConvId, setActiveConvId] = useState<string | null>(
    locState?.conversationId || (locState?.initialPrompt ? null : conversations[0]?.id || null)
  );
  const [showHistoryPane, setShowHistoryPane] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [previewSource, setPreviewSource] = useState<SourceCitation | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const consumedInitialRef = useRef(false);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || null,
    [conversations, activeConvId]
  );

  const previewDoc = useMemo(
    () =>
      previewSource ? documents.find((d) => d.id === previewSource.documentId) || null : null,
    [documents, previewSource]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, isTyping]);

  useEffect(() => {
    if (!mobileHistoryOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileHistoryOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileHistoryOpen]);

  const sendQuestion = async (rawText: string, existingConvOverride?: ChatConversation | null) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    setInput('');
    const nowIso = new Date().toISOString();
    const userMessage: ChatMessageType = {
      id: `msg-${Date.now()}`,
      sender: 'employee',
      content: trimmed,
      timestamp: nowIso,
      language,
    };

    const baseConv = existingConvOverride !== undefined ? existingConvOverride : activeConversation;
    const convId = baseConv?.id || `conv-${Date.now()}`;
    const updatedWithUser: ChatConversation = baseConv
      ? {
          ...baseConv,
          language,
          updatedAt: nowIso,
          messages: [...baseConv.messages, userMessage],
        }
      : {
          id: convId,
          title: trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed,
          employeeId: currentUser.employeeId,
          employeeName: currentUser.name,
          language,
          category: 'General',
          updatedAt: nowIso,
          messages: [userMessage],
        };

    setActiveConvId(convId);
    upsertConversation(updatedWithUser);
    setIsTyping(true);

    try {
      const result = await chatService.askPolicyAssistant(trimmed, language, documents);
      const aiMessage: ChatMessageType = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        content: result.content,
        timestamp: new Date().toISOString(),
        language,
        source: result.source,
        isIllustrative: true,
        feedback: null,
      };

      const matchedDoc = result.source
        ? documents.find((d) => d.id === result.source!.documentId)
        : undefined;

      const finalConv: ChatConversation = {
        ...updatedWithUser,
        category: matchedDoc?.category || updatedWithUser.category,
        updatedAt: aiMessage.timestamp,
        messages: [...updatedWithUser.messages, aiMessage],
      };

      upsertConversation(finalConv);
      logEmployeeQuery({
        id: `qry-${Date.now()}`,
        employeeName: currentUser.name,
        employeeId: currentUser.employeeId,
        department: currentUser.department,
        question: trimmed,
        aiResponse: result.content,
        language,
        category: matchedDoc?.category || 'General',
        status: result.source ? 'Answered' : 'Unanswered',
        feedback: 'None',
        date: aiMessage.timestamp,
        source: result.source,
        conversationContext: `Conversation "${finalConv.title}" (${finalConv.messages.length} turns).`,
        escalated: false,
      });
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (locState?.initialPrompt && !consumedInitialRef.current) {
      consumedInitialRef.current = true;
      sendQuestion(locState.initialPrompt, null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locState?.initialPrompt]);

  const handleNewChat = () => {
    setActiveConvId(null);
    setInput('');
    setMobileHistoryOpen(false);
  };

  const handleClearConversation = () => {
    if (!activeConversation) return;
    upsertConversation({
      ...activeConversation,
      messages: [],
      updatedAt: new Date().toISOString(),
    });
    setClearConfirmOpen(false);
    pushToast('Conversation cleared', 'info');
  };

  const handleRegenerate = async () => {
    if (!activeConversation || isTyping) return;
    const msgs = activeConversation.messages;
    const lastUserIdx = [...msgs].reverse().findIndex((m) => m.sender === 'employee');
    if (lastUserIdx === -1) return;
    const actualUserIdx = msgs.length - 1 - lastUserIdx;
    const lastQuestion = msgs[actualUserIdx].content;
    const trimmedMessages = msgs.slice(0, actualUserIdx + 1);

    setIsTyping(true);
    const result = await chatService.askPolicyAssistant(lastQuestion, language, documents);
    const regenerated: ChatMessageType = {
      id: `msg-${Date.now()}`,
      sender: 'assistant',
      content: result.content,
      timestamp: new Date().toISOString(),
      language,
      source: result.source,
      isIllustrative: true,
      feedback: null,
    };

    upsertConversation({
      ...activeConversation,
      language,
      updatedAt: regenerated.timestamp,
      messages: [...trimmedMessages, regenerated],
    });
    setIsTyping(false);
    pushToast('Response regenerated', 'info');
  };

  const latestAssistantId = useMemo(() => {
    if (!activeConversation) return null;
    const rev = [...activeConversation.messages].reverse().find((m) => m.sender === 'assistant');
    return rev?.id || null;
  }, [activeConversation]);

  const renderThreadsList = (isDrawer: boolean) => (
    <div className="flex flex-col h-full bg-[#FAFBF7]">
      <div className="px-3.5 py-3 border-b border-[#EDF1E9] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-[#101410]">Recent Threads</span>
          <span className="text-xs text-[#5E5E61] tabular-nums bg-[#EAF2DF] px-2 py-0.5 rounded-full">
            {conversations.length}
          </span>
        </div>
        {isDrawer && (
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(false)}
            aria-label="Close conversation history"
            className="w-9 h-9 rounded-full text-[#5E5E61] hover:bg-[#EDF3E4] inline-flex items-center justify-center text-[18px] leading-none"
          >
            ×
          </button>
        )}
      </div>

      {isDrawer && (
        <div className="p-2.5 border-b border-[#EDF1E9]">
          <Button
            variant="contained"
            fullWidth
            size="small"
            startIcon={<MessageSquarePlus className="w-4 h-4" />}
            onClick={handleNewChat}
          >
            Start New Chat
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.map((conv) => {
          const selected = conv.id === activeConvId;
          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => {
                setActiveConvId(conv.id);
                if (isDrawer) setMobileHistoryOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-[10px] transition-colors min-h-[48px] ${
                selected ? 'bg-[#DAE7C7]/75 text-[#08482D]' : 'hover:bg-white text-[#101410]'
              }`}
            >
              <p className="text-[13px] font-semibold truncate">{conv.title}</p>
              <p className="text-[11.5px] text-[#5E5E61] mt-0.5 tabular-nums">
                {conv.language} · {formatRelativeTime(conv.updatedAt)}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col chat-viewport min-h-[460px] bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden">
      {/* Top Chat Toolbar */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-[#E3E9DD] bg-[#FAFBF7] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          {/* Desktop toggle */}
          <button
            type="button"
            onClick={() => setShowHistoryPane((v) => !v)}
            aria-label="Toggle recent conversations panel"
            className="hidden md:inline-flex w-9 h-9 items-center justify-center rounded-[10px] border border-[#E3E9DD] bg-white text-[#5E5E61] hover:text-[#08482D] hover:border-[#CFD9C6] hover:bg-[#EDF3E4] transition-colors duration-150 shrink-0"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          {/* Mobile history drawer trigger */}
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            aria-label="Open recent conversations drawer"
            className="md:hidden inline-flex items-center gap-1.5 h-10 px-3 rounded-full border border-[#E3E9DD] bg-white text-[#08482D] hover:border-[#08482D] text-[12.5px] font-semibold transition-colors shrink-0"
          >
            <PanelLeft className="w-4 h-4" />
            <span>History</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-heading-sm text-[#101410] truncate">
              {activeConversation?.title || 'New HR Policy Conversation'}
            </h1>
            <p className="hidden sm:block text-[12px] text-[#5E5E61] truncate">
              Answers are retrieved strictly from approved &amp; published illustrative HR policies
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
          <LanguageSwitcher value={language} onChange={setLanguage} compact />
          <div className="flex items-center gap-1.5">
            <Button
              variant="outlined"
              size="small"
              startIcon={<MessageSquarePlus className="w-3.5 h-3.5" />}
              onClick={handleNewChat}
            >
              New Chat
            </Button>
            {activeConversation && activeConversation.messages.length > 0 && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => setClearConfirmOpen(true)}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Chat Body + Optional Left History Panel */}
      <div className="flex-1 flex min-h-0 relative">
        {showHistoryPane && (
          <aside className="hidden md:flex flex-col w-[260px] border-r border-[#E3E9DD] bg-[#FAFBF7] shrink-0">
            {renderThreadsList(false)}
          </aside>
        )}

        {/* Mobile History Slide-Over Drawer */}
        {mobileHistoryOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Conversation history"
          >
            <div
              className="fixed inset-0 bg-[#101410]/40 backdrop-blur-[2px]"
              onClick={() => setMobileHistoryOpen(false)}
              aria-hidden="true"
            />
            <div className="relative w-[290px] max-w-[85vw] dvh-screen z-10 border-r border-[#E3E9DD] shadow-lg">
              {renderThreadsList(true)}
            </div>
          </div>
        )}

        {/* Main Message Canvas */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#F5F8EF]/55">
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4 sm:space-y-5">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="max-w-xl mx-auto py-4 sm:py-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#DAE7C7] text-[#08482D] mx-auto flex items-center justify-center mb-3.5">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-heading-xl text-[#101410] text-balance">
                  Ask anything about company HR policies
                </h2>
                <p className="text-[13.5px] sm:text-[14px] text-[#5E5E61] mt-1.5 leading-relaxed">
                  Receive grounded answers with document version, page number, and section excerpts.
                  Switch between English, Hindi, and Kannada at any time.
                </p>
                <p className="font-note text-[22px] text-[#08482D] mt-2">
                  Pick a starter question below
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendQuestion(q)}
                      className="px-3.5 py-2 rounded-full bg-white border border-[#E3E9DD] hover:border-[#08482D] hover:bg-[#EAF2DF] text-[13px] font-medium text-[#101410] transition-colors text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {activeConversation.messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    onViewSource={(src) => setPreviewSource(src)}
                    onFeedback={
                      msg.sender === 'assistant'
                        ? (fb) => setMessageFeedback(activeConversation.id, msg.id, fb)
                        : undefined
                    }
                    onRegenerate={handleRegenerate}
                    isLatestAssistant={msg.id === latestAssistantId}
                  />
                ))}
                {isTyping && (
                  <div className="space-y-2">
                    <LoadingSkeleton variant="chat" />
                    <div className="pl-11">
                      <Loader
                        size="sm"
                        label={`Searching approved policy documents in ${language}…`}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer pinned cleanly at bottom of flex container */}
          <div className="p-3 sm:p-4 bg-white border-t border-[#E3E9DD] shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                aria-label={`Ask an HR policy question in ${language}`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isTyping}
                placeholder={`Ask an HR policy question (${language})...`}
                className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#F5F8EF] border border-[#CFD9C6] focus:border-[#08482D] focus:bg-white focus:ring-2 focus:ring-[#08482D]/10 text-sm text-[#101410] placeholder:text-[#6F7570] focus:outline-none transition-all duration-150"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isTyping || !input.trim()}
                className="h-11 min-w-[44px] px-4 sm:px-5 rounded-full bg-[#08482D] hover:bg-[#0A5B39] active:scale-[0.985] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-150 shrink-0"
              >
                <span className="hidden sm:inline">Send</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mt-2 px-1 text-[11.5px] text-[#5E5E61]">
              <span>Illustrative mock policy information only.</span>
              <button
                type="button"
                onClick={() => navigate('/employee/tickets')}
                className="inline-flex items-center gap-1 font-medium text-[#08482D] hover:underline"
              >
                <LifeBuoy className="w-3.5 h-3.5 shrink-0" />
                Need human HR help? Raise a ticket
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Document Source Preview Modal */}
      <FormDialog
        open={Boolean(previewSource)}
        onClose={() => setPreviewSource(null)}
        title={previewSource?.documentName || 'Policy Source Preview'}
        subtitle={
          previewSource
            ? `Version ${previewSource.version} · Page ${previewSource.page} · ${previewSource.section}`
            : undefined
        }
        maxWidth="md"
        fullScreenOnMobile
      >
        {previewDoc ? (
          <DocumentPreview document={previewDoc} highlightPage={previewSource?.page} />
        ) : (
          <p className="text-[14px] text-[#5E5E61]">
            {previewSource?.excerpt || 'Document preview unavailable.'}
          </p>
        )}
      </FormDialog>

      <ConfirmationDialog
        open={clearConfirmOpen}
        title="Clear this conversation?"
        description="All messages in the active chat thread will be removed from this session."
        confirmLabel="Clear messages"
        tone="danger"
        onConfirm={handleClearConversation}
        onCancel={() => setClearConfirmOpen(false)}
      />
    </div>
  );
};
