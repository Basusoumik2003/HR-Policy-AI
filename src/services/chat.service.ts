import { generateMockAIResponse, INITIAL_CONVERSATIONS } from '../mocks/chat.mock';
import { ChatConversation, HRDocument, SupportedLanguage } from '../types';
import { readStorage, writeStorage } from './storage';
import { ragApi } from './rag.api';

const CONVS_KEY = 'chat_conversations';

export const chatService = {
  getConversations(): ChatConversation[] {
    return readStorage<ChatConversation[]>(CONVS_KEY, INITIAL_CONVERSATIONS);
  },

  saveConversations(conversations: ChatConversation[]): ChatConversation[] {
    writeStorage(CONVS_KEY, conversations);
    return conversations;
  },

  async askPolicyAssistant(
    question: string,
    language: SupportedLanguage,
    allDocs: HRDocument[]
  ) {
    try {
      const response = await ragApi.queryPolicy(question, language);
      const source = response.sources[0];
      return {
        content: response.answer,
        source: source ? {
          documentId: source.documentId,
          documentName: source.documentName || allDocs.find((doc) => doc.id === source.documentId)?.name || 'HR Policy',
          version: source.documentVersion,
          page: source.page,
          section: source.section || 'Policy content',
          excerpt: response.answer,
        } : undefined,
      };
    } catch {
      const publishedDocs = allDocs.filter((d) => d.status === 'PUBLISHED');
      return generateMockAIResponse(question, language, publishedDocs);
    }
  },
};
