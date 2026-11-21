import { INITIAL_TICKETS } from '../mocks/tickets.mock';
import { HRTicket } from '../types';
import { readStorage, writeStorage } from './storage';

const TICKETS_KEY = 'hr_tickets';

export const ticketService = {
  getTickets(): HRTicket[] {
    return readStorage<HRTicket[]>(TICKETS_KEY, INITIAL_TICKETS);
  },

  saveTickets(tickets: HRTicket[]): HRTicket[] {
    writeStorage(TICKETS_KEY, tickets);
    return tickets;
  },
};
