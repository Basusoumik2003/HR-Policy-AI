import { INITIAL_DOCUMENTS } from '../mocks/documents.mock';
import { HRDocument } from '../types';
import { readStorage, writeStorage } from './storage';

const DOCS_KEY = 'hr_documents';

export const documentService = {
  getDocuments(): HRDocument[] {
    return readStorage<HRDocument[]>(DOCS_KEY, INITIAL_DOCUMENTS);
  },

  saveDocuments(docs: HRDocument[]): HRDocument[] {
    writeStorage(DOCS_KEY, docs);
    return docs;
  },
};
