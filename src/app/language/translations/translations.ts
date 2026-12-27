/** Texts of the site. Each language has its own file, with all of them. */
export interface Translations {
  page: {
    /** Title of the browser tab. The French one is also in `index.html`. */
    title: string;
    heading: string;
  };
  languageToggle: {
    /** Accessible name of the switch: "English" in both languages, because on means English. */
    label: string;
    /** Visible marks of the two positions. */
    french: string;
    english: string;
  };
  colorMode: {
    /** Accessible name of the group of buttons. Not visible. */
    label: string;
    light: string;
    dark: string;
    accessible: string;
  };
  healthChecks: {
    health: string;
    liveness: string;
    readiness: string;
    readinessDetails: string;
    password: string;
    ping: string;
    success: string;
    failure: string;
    unreachable: string;
  };
}
