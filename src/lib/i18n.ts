// All UI copy lives here so Kannada (kn) can be added without touching pages.
export type Lang = "en" | "kn";
const en = {
  tagline: "Find Flexible Jobs. Earn While You Learn.",
  findJobs: "Find jobs",
  privacyStrip: "Your number stays private until you're hired",
  hiring: "Hiring?",
  postJob: "Post a job",
  womenFriendly: "Women-friendly",
  verified: "Verified by Find My Work",
  apply: "Apply now",
  login: "Login",
  jobAlerts: "Job interests",
  alertIntro: "Choose the work you are interested in. New jobs are matched to your preferred city and availability above.",
  alertCategories: "Interested job types",
  alertTracking: "Save new matching jobs",
  alertConsent: "Your choices stay private. Only new open jobs posted after you save your interests are matched.",
  alertInAppOnly: "Matching jobs are saved here in your profile. No WhatsApp or email messages are sent.",
  alertSave: "Save job interests",
  alertSaving: "Saving interests…",
  alertSaved: "Job interests saved",
  alertError: "Could not save job interests. Please try again.",
  alertChoose: "Choose at least one job type before turning on matching.",
  alertLoadError: "Could not load job interests. Please try again.",
  alertRetry: "Try again",
  alertMatches: "Recent matching jobs",
  alertEmpty: "No new matches yet. Save your interests and matching jobs posted afterwards will appear here.",
  alertUnavailable: "This job is no longer available.",
  alertView: "View job",
  alertLoading: "Loading job interests…",
  alertBrowseIntro: "Save your work interests to collect relevant new jobs, even while you are away from the app.",
  alertBrowseLink: "View my job matches",
};
export type Dict = typeof en;
const dicts: Record<Lang, Partial<Dict>> = { en, kn: {} };
export function t(key: keyof Dict, lang: Lang = "en"): string {
  return dicts[lang][key] ?? en[key];
}
