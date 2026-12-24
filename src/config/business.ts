export const business = {
  name: "Enfiesta",
  region: "Región del Maule",
  whatsapp: "56998895920",
  email: "contacto@enfiesta.cl",
  phone: "+56 9 9889 5920",
  instagram: "en.fiesta",
  city: "Talca",
  googleProfile: "",
  searchVerification: import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  ga4: import.meta.env.PUBLIC_GA4_ID || "",
};
export const events = [
  "Cumpleaños",
  "Matrimonios",
  "Colegios",
  "Empresas",
  "Municipalidades",
];
export const inflatableDestinations = [
  { commune: "Talca" },
  { commune: "Linares" },
  { commune: "Curicó" },
  { commune: "Constitución" },
  { commune: "Licantén" },
  { commune: "Licantén", sector: "Iloca" },
  { commune: "Pelluhue" },
  { commune: "Constitución", sector: "Pellines" },
];
export const inflatableCities = inflatableDestinations.map(
  ({ commune, sector }) => sector ?? commune,
);
