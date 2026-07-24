import { contextBridge, ipcRenderer } from 'electron';

const call = (ch: string, ...a: unknown[]) => ipcRenderer.invoke(ch, ...a);

contextBridge.exposeInMainWorld('api', {
  profiles: () => call('profiles:list'),
  createProfile: (name: string, importExisting: boolean) => call('profiles:create', name, importExisting),
  setProfile: (id: string) => call('profiles:set', id),
  deleteProfile: (id: string) => call('profiles:delete', id),
  readCv: () => call('cv:read'),
  writeCv: (text: string) => call('cv:write', text),
  jobs: () => call('jobs:list'),
  setStatus: (n: number, state: string) => call('jobs:status', n, state),
  addToInbox: (url: string) => call('inbox:add', url),
  inbox: () => call('inbox:read'),
  scan: () => call('scan:run'),
  followUps: () => call('followups:read'),
  report: (file: string) => call('report:read', file),
  openExternal: (url: string) => call('open:external', url),
});
