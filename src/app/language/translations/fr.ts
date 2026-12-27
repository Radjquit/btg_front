import { Translations } from './translations';

/** French texts of the site. */
export const FR: Translations = {
  page: {
    title: 'État du serveur - BTG',
    heading: 'État du serveur',
  },
  languageToggle: {
    label: 'English',
    french: 'FR',
    english: 'EN',
  },
  colorMode: {
    label: 'Couleurs',
    light: 'Clair',
    dark: 'Sombre',
    accessible: 'Accessible',
  },
  healthChecks: {
    health: 'Santé',
    liveness: 'Vivacité',
    readiness: 'Disponibilité',
    readinessDetails: 'Détails de la disponibilité',
    password: 'Mot de passe',
    ping: 'Tester',
    success: 'Succès',
    failure: 'Échec',
    unreachable: 'Serveur injoignable',
  },
};
