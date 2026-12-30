import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { ChatMessage as ChatMessageType, SourceCitation } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';
import { SourceReferenceCard } from './SourceReferenceCard';

interface ChatMessageProps {
  message: ChatMessageType;
  onViewSource: (source: SourceCitation) => void;
  onFeedback?: (feedback: 'helpful' | 'not_helpful') => void;
  onRegenerate?: () => void;
  isLatestAssistant?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onViewSource,
  onFeedback,
  onRegenerate,
  isLatestAssistant = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard fallback ignored
    }
  };

  if (message.sender === 'employee') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="flex justify-end"
      >
        <div className="max-w-[88%] sm:max-w-[72%] min-w-0">
          <div className="bg-[#08482D] text-white rounded-[16px] rounded-br-[4px] px-4 py-2.5 text-sm leading-relaxed break-anywhere">
            {message.content}
          </div>
          <p className="text-xs text-[#6F7570] text-right mt-1 tabular-nums">
            {formatRelativeTime(message.timestamp)}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-start gap-2.5 sm:gap-3 min-w-0"
    >
      <div
        className="w-8 h-8 rounded-full bg-[#DAE7C7] text-[#08482D] border border-[#CFE0B9] flex items-center justify-center shrink-0 mt-0.5"
        aria-hidden="true"
      >
        <Sparkles className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0 max-w-[calc(100%-42px)] sm:max-w-[80%]">
        <div className="bg-white border border-[#E3E9DD] rounded-[16px] rounded-tl-[4px] p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1.5">
            <span className="text-xs font-semibold text-[#08482D]">
              HR Clause Assistant · {message.language}
            </span>
            <span className="text-[11px] font-medium text-[#6F7570]">
              Illustrative Policy Data
            </span>
          </div>

          <p className="text-sm text-[#101410] leading-[1.6] whitespace-pre-line break-anywhere">
            {message.content}
          </p>

          {message.source && (
            <SourceReferenceCard source={message.source} onViewSource={onViewSource} />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#EDF1E9]">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-[#5E5E61] hover:text-[#101410] hover:bg-[#F2F6EC] transition-colors duration-150"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#238653]" />
                    <span className="text-[#238653]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {onFeedback && (
                <>
                  <button
                    type="button"
                    onClick={() => onFeedback('helpful')}
                    aria-label="Mark response helpful"
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 ${
                      message.feedback === 'helpful'
                        ? 'bg-[#E6F4EC] text-[#238653]'
                        : 'text-[#5E5E61] hover:bg-[#F2F6EC] hover:text-[#101410]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Helpful</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onFeedback('not_helpful')}
                    aria-label="Mark response not helpful"
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 ${
                      message.feedback === 'not_helpful'
                        ? 'bg-[#FCEAEA] text-[#C74646]'
                        : 'text-[#5E5E61] hover:bg-[#F2F6EC] hover:text-[#101410]'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>Not helpful</span>
                  </button>
                </>
              )}

              {isLatestAssistant && onRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-[#5E5E61] hover:text-[#08482D] hover:bg-[#F2F6EC] transition-colors duration-150"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              )}
            </div>

            <span className="text-xs text-[#6F7570] tabular-nums">
              {formatRelativeTime(message.timestamp)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
