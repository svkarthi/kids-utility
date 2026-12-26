import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SubAppPlugin } from '@core/plugins/types';

export type Subject = 'Science' | 'SocialScience';
export type Mission = {
  id: string;
  title: string;
  cards: [string, string, string];
  clues: [string, string, string];
};
export type Course = Pick<SubAppPlugin, 'title'|'description'|'icon'|'tint'|'tintBg'|'darkTintBg'> & {
  route: Subject;
  missions: Mission[];
};

type RecordBook = { completed: Record<string, string>; active?: string; step: number };
const empty = (): RecordBook => ({ completed: {}, step: 0 });
export const initialBooks: Record<Subject, RecordBook> = { Science: empty(), SocialScience: empty() };
const slice = createSlice({
  name: 'discovery',
  initialState: initialBooks,
  reducers: {
    startMission(state, { payload }: PayloadAction<{subject: Subject; id: string}>) {
      const book = state[payload.subject];
      if (book.active !== payload.id) {
        book.active = payload.id;
        book.step = 0;
      }
    },
    matchCard(state, { payload }: PayloadAction<{subject: Subject; id: string; card: number; time: string}>) {
      const book = state[payload.subject];
      if (book.active !== payload.id || book.step !== payload.card) return;
      if (++book.step === 3) {
        book.completed[payload.id] ??= payload.time;
        book.active = undefined;
        book.step = 0;
      }
    },
    resetBook(state, {payload}: PayloadAction<Subject>) { state[payload] = empty(); },
  },
});
export const {startMission, matchCard, resetBook} = slice.actions;
export default slice.reducer;

export function makePlugin(course: Course): SubAppPlugin {
  const { route, missions, ...meta } = course;
  const {icon,tint,tintBg,darkTintBg} = meta;
  const shared = {pluginId:route, pluginTitle:meta.title, icon,tint,tintBg,darkTintBg};
  return {
    ...meta, id: route, route,
    getCount: s => Object.keys(s.discovery[route].completed).length,
    getSummaryBadge: s => Object.keys(s.discovery[route].completed).length + ' / ' + missions.length + ' stars',
    getQuickActions: () => [{id:route, label:meta.title, icon, target:{route, params:{mission:'continue'}}}],
    search: (_,query) => missions.filter(m => [meta.title,m.title,...m.cards,...m.clues].join(' ').toLowerCase().includes(query.toLowerCase()))
      .map(m => ({...shared,id:route+m.id,title:m.title,subtitle:meta.title,target:{route,params:{mission:m.id}}})),
    getRecentActivity: (s,limit=5) => {
      const done = s.discovery[route].completed;
      return missions.filter(m=>done[m.id]).map(m=>({...shared,id:route+m.id,title:m.title,
        subtitle:meta.title+' · Star earned',timestamp:done[m.id],target:{route,params:{mission:m.id}}}))
        .sort((a,b)=>b.timestamp.localeCompare(a.timestamp)).slice(0,limit);
    },
  };
}
