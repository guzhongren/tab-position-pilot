export type NewTabPositionWithOpener =
  | 'first'
  | 'last'
  | 'leftOfOpener'
  | 'rightOfOpener'
  | 'chromeDefault';

export type NewTabPositionNoOpener = 'first' | 'last' | 'chromeDefault';

export type AfterClose =
  | 'first'
  | 'last'
  | 'left'
  | 'right'
  | 'recentlyUsed'
  | 'opener'
  | 'chromeDefault';

export type Activation = 'foreground' | 'background' | 'default';

export interface Settings {
  newTabPositionWithOpener: NewTabPositionWithOpener;
  newTabPositionNoOpener: NewTabPositionNoOpener;
  afterClose: AfterClose;
  newTabActivation: Activation;
}
