import { generateMockAIResponse, INITIAL_CONVERSATIONS } from '../mocks/chat.mock';
import { ChatConversation, HRDocument, SupportedLanguage } from '../types';
import { readStorage, writeStorage } from './storage';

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
    // Only approved + published documents are searchable by employees
    const publishedDocs = allDocs.filter((d) => d.status === 'PUBLISHED');
    await new Promise((resolve) => setTimeout(resolve, 680));
    return generateMockAIResponse(question, language, publishedDocs);
  },
};
