import { fakeBrowser } from 'wxt/testing/fake-browser';

export const TEST_WINDOW_ID = 1;

export interface MockTab {
  id: number;
  index: number;
  pinned: boolean;
  url?: string;
  title?: string;
  groupId: number;
  openerTabId?: number;
  windowId: number;
  active: boolean;
}

interface MockTabState {
  create(props?: Partial<MockTab> & { active?: boolean }): Promise<MockTab>;
  get(id: number): Promise<MockTab>;
  query(query?: {
    active?: boolean;
    windowId?: number;
    pinned?: boolean;
  }): Promise<MockTab[]>;
  update(id: number, info: Partial<MockTab>): Promise<MockTab>;
  remove(id: number): Promise<void>;
  move(id: number, props: { index: number; windowId?: number }): Promise<MockTab>;
  group(props: { tabIds: number[]; groupId?: number }): Promise<number>;
}

let tabs: MockTab[] = [];
let nextId = 1;
let activeId: number | undefined;

const reindex = () =>
  tabs.forEach((tab, i) => {
    tab.index = i;
  });

const view = (tab: MockTab): MockTab => ({ ...tab, active: activeId === tab.id });

// ponytail: only the tabs subset used by tests; Chrome details like pinning-to-front are not simulated
const mockTabs: MockTabState = {
  async create(props = {}) {
    const id = nextId++;
    const tab: MockTab = {
      id,
      index: 0,
      pinned: props.pinned ?? false,
      url: props.url,
      title: props.title,
      groupId: props.groupId ?? -1,
      openerTabId: props.openerTabId,
      windowId: props.windowId ?? TEST_WINDOW_ID,
      active: false,
    };
    const at = Math.max(0, Math.min(props.index ?? tabs.length, tabs.length));
    tabs.splice(at, 0, tab);
    reindex();
    if (props.active ?? true) activeId = id;
    return view(tab);
  },
  async get(id) {
    const tab = tabs.find(t => t.id === id);
    if (!tab) throw new Error(`No tab with id ${id}`);
    return view(tab);
  },
  async query(query = {}) {
    return tabs
      .filter(
        t =>
          (query.active == null || (activeId === t.id) === query.active) &&
          (query.windowId == null || t.windowId === query.windowId) &&
          (query.pinned == null || t.pinned === query.pinned),
      )
      .map(view);
  },
  async update(id, info) {
    const tab = tabs.find(t => t.id === id);
    if (!tab) throw new Error(`No tab with id ${id}`);
    Object.assign(tab, info);
    if (info.active === true) activeId = id;
    else if (info.active === false && activeId === id) activeId = undefined;
    return view(tab);
  },
  async remove(id) {
    const i = tabs.findIndex(t => t.id === id);
    if (i >= 0) {
      tabs.splice(i, 1);
      reindex();
    }
  },
  async move(id, { index }) {
    const i = tabs.findIndex(t => t.id === id);
    if (i < 0) throw new Error(`No tab with id ${id}`);
    const [tab] = tabs.splice(i, 1);
    if (!tab) throw new Error(`No tab with id ${id}`);
    // Simulate Chrome ungrouping a grouped tab on move, so sortTabs re-grouping is exercised
    if (tab.groupId !== -1) tab.groupId = -1;
    const at = index === -1 ? tabs.length : Math.max(0, Math.min(index, tabs.length));
    tabs.splice(at, 0, tab);
    reindex();
    return view(tab);
  },
  async group({ tabIds, groupId = 1 }) {
    for (const id of tabIds) {
      const tab = tabs.find(t => t.id === id);
      if (tab) tab.groupId = groupId;
    }
    return groupId;
  },
};

export const chromeMock = {
  tabs: mockTabs,
  install() {
    (globalThis as Record<string, unknown>).chrome = { ...fakeBrowser, tabs: mockTabs };
    (globalThis as Record<string, unknown>).browser = (globalThis as Record<string, unknown>)
      .chrome;
  },
  reset() {
    tabs = [];
    nextId = 1;
    activeId = undefined;
  },
};
