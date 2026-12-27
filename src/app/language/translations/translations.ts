/** Texts of the site. Each language has its own file, with all of them. */
export interface Translations {
  languageToggle: {
    /** Name of the other language, written in that language. */
    label: string;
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
