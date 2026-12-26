import { createContext } from 'react';
import UserStore from './store/UserStore';
import BookStore from './store/BookStore';

export type RootContextValue = {
  user: InstanceType<typeof UserStore>;
  book: InstanceType<typeof BookStore>;
};

export const Context = createContext<RootContextValue | null>(null);
