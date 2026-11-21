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
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex justify-end"
      >
        <div className="max-w-[88%] sm:max-w-[72%] min-w-0">
          <div className="bg-[#08482D] text-white rounded-[18px] rounded-br-[4px] px-3.5 sm:px-4 py-2.5 sm:py-3 text-[14px] sm:text-[14.5px] leading-relaxed break-anywhere">
            {message.content}
          </div>
          <p className="text-[11.5px] text-[#5E5E61] text-right mt-1 tabular-nums">
            {formatRelativeTime(message.timestamp)}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="flex items-start gap-2 sm:gap-3 min-w-0"
    >
      <div
        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#DAE7C7] text-[#08482D] border border-[#C6DAA9] flex items-center justify-center shrink-0 mt-0.5"
        aria-hidden="true"
      >
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </div>

      <div className="flex-1 min-w-0 max-w-[calc(100%-36px)] sm:max-w-[80%]">
        <div className="bg-white border border-[#E3E9DD] rounded-[18px] rounded-tl-[4px] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1.5">
            <span className="text-[12px] font-semibold text-[#08482D]">
              HR Clause Assistant · {message.language}
            </span>
            <span className="text-[11px] font-medium text-[#5E5E61]">
              Illustrative Policy Data
            </span>
          </div>

          <p className="text-[14px] sm:text-[14.5px] text-[#101410] leading-[1.6] whitespace-pre-line break-anywhere">
            {message.content}
          </p>

          {message.source && (
            <SourceReferenceCard source={message.source} onViewSource={onViewSource} />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#EFF3EB]">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-medium text-[#5E5E61] hover:text-[#101410] hover:bg-[#F2F6EC] transition-colors"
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
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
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
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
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
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-medium text-[#5E5E61] hover:text-[#08482D] hover:bg-[#F2F6EC] transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              )}
            </div>

            <span className="text-[11.5px] text-[#5E5E61] tabular-nums">
              {formatRelativeTime(message.timestamp)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
