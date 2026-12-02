export const site = 'https://www.gestiag.fr';
export const email = 'contact@gestiag.com';
export const quote = 'mailto:' + email + '?subject=Demande%20de%20devis';
export const offices = '/location-de-bureaux';
export const officeInquiry = 'mailto:' + email + '?subject=Demande%20de%20disponibilit%C3%A9%20%E2%80%93%20Location%20de%20bureaux';
export const directions = 'https://www.google.com/maps/search/?api=1&query=Gesti%27AG+523+rue+Jean+Jaur%C3%A8s+Lourches';
export const google = 'https://www.google.com/maps/search/?api=1&query=Gesti%27AG+Lourches';

export const services = [
  ['Location de bureaux', 'Un espace de travail pour vos besoins professionnels.', offices, 'bureau'],
  ['Gestion administrative', 'Déléguez vos tâches administratives, sur site ou à distance.', '/gestion-administrative', 'gestion'],
  ['Accompagnement RH', 'Un appui pour le suivi administratif de votre équipe.', '/accompagnement-rh'],
  ['Facturation et pré-comptabilité', 'Organisez votre facturation et préparez vos pièces comptables.', site + '/about-6-2'],
  ['Formation professionnelle', 'Découvrez les possibilités de formation.', site + '/about-6-3'],
  ['Chasseur de biens', 'Faites-vous accompagner dans votre recherche.', site + '/about-6-4'],
  ['Immobilier', 'Découvrez les prestations immobilières de Gesti’AG.', site + '/about-6-5'],
];

export const navigation = [
  ['À propos de Gesti’AG', '/#a-propos'], ['Expertises', '/#expertises'],
  ['Nous trouver', directions], ['Contact', '/#contact'], ['FAQ', '/#faq'],
  ['Connexion', '/#connexion'], ['Réserver un bureau', offices],
];

