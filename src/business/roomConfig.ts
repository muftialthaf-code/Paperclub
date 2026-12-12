/** Shared by Table Vote's phone and server code. One place to tune how often phones ask the server for updates. */
export const ROOM_POLL_MS=1500;
export type RoomKind='rather'|'likely'|'hottakes'|'majority'|'menu';
export const ROOM_KINDS:RoomKind[]=['rather','likely','hottakes','majority','menu'];
export const ROOM_JOIN_PARAM='room';
