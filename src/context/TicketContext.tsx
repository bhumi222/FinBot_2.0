'use client';

import React, { createContext, useContext, useEffect, useReducer, ReactNode } from 'react';
import { Ticket } from '../../src/types/models';
import { save, load } from '../../src/lib/storage';

interface TicketState {
  tickets: Ticket[];
}

type Action =
  | { type: 'ADD_TICKET'; payload: Ticket }
  | { type: 'UPDATE_TICKET'; payload: Ticket }
  | { type: 'SET_TICKETS'; payload: Ticket[] };

const initialState: TicketState = {
  tickets: [],
};

const TicketContext = createContext<any>(undefined);

function ticketReducer(state: TicketState, action: Action): TicketState {
  switch (action.type) {
    case 'SET_TICKETS':
      return { tickets: action.payload };
    case 'ADD_TICKET':
      return { tickets: [...state.tickets, action.payload] };
    case 'UPDATE_TICKET':
      return {
        tickets: state.tickets.map(t =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    default:
      return state;
  }
}

export const TicketProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(
    ticketReducer,
    initialState,
    () => load('tickets') || initialState
  );

  useEffect(() => {
    save('tickets', state);
  }, [state]);

  const addTicket = (ticket: Ticket) => dispatch({ type: 'ADD_TICKET', payload: ticket });
  const updateTicket = (ticket: Ticket) => dispatch({ type: 'UPDATE_TICKET', payload: ticket });

  return (
    <TicketContext.Provider value={{ ...state, addTicket, updateTicket }}>
      {children}
    </TicketContext.Provider>
  );
};

export const useTickets = () => {
  const ctx = useContext(TicketContext);
  if (!ctx) throw new Error('useTickets must be used inside TicketProvider');
  return ctx;
};
