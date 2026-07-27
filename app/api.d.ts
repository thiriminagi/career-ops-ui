export interface Job {
  n: number; date: string; company: string; role: string; score: string;
  status: string; report: string; notes: string; url: string;
}
export interface ProfilesState { active: string | null; profiles: { id: string; name: string }[]; codeRoot: string }
export interface Api {
  profiles(): Promise<ProfilesState>;
  createProfile(name: string, importExisting: boolean): Promise<{ id: string; name: string }>;
  setProfile(id: string): Promise<void>;
  deleteProfile(id: string): Promise<void>;
  readCv(): Promise<string>;
  writeCv(text: string): Promise<void>;
  jobs(): Promise<{ jobs: Job[]; states: string[] }>;
  setStatus(n: number, state: string): Promise<{ code: number; out: string }>;
  addToInbox(url: string): Promise<void>;
  inbox(): Promise<string[]>;
  scan(): Promise<{ code: number; out: string }>;
  followUps(): Promise<string>;
  report(file: string): Promise<string>;
  openExternal(url: string): Promise<void>;
}
declare global { interface Window { api: Api } }
