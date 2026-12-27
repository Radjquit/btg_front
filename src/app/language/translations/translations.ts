/** Texts of the site. Each language has its own file, with all of them. */
export interface Translations {
  languageToggle: {
    /** Accessible name of the switch: "English" in both languages, because on means English. */
    label: string;
    /** Visible marks of the two positions. */
    french: string;
    english: string;
  };
  healthChecks: {
    health: string;
    liveness: string;
    readiness: string;
    readinessDetails: string;
    password: string;
    ping: string;
    unreachable: string;
  };
}
