export const SITE = {
  name: "Bali Hidden Canyon",
  url: "https://www.balihiddencanyon.com",
  phone: "+62 81 347 294 219",
  wa: "6281347294219",
  email: "info@balihiddencanyon.com",
  address: "Jl. Sahadewa, Banjar Wangbung, Guwang, Sukawati, Gianyar, Bali 80582",
  maps: "https://www.google.com/maps/search/?api=1&query=Hidden+Canyon+Beji+Guwang",
};

export const NAV = [
  { id: "canyon", label: "The canyon" },
  { id: "trek", label: "The trek" },
  { id: "stone", label: "Geology" },
  { id: "experiences", label: "Experiences" },
  { id: "visit", label: "Plan your visit" },
  { id: "questions", label: "Questions" },
];

export const RATING_LABELS = ["Terrain", "Length", "Difficulty", "Water"] as const;

/** Ratings and distances come from the canyon's own trekking cards and trail map. */
export const CANYONS = [
  {
    name: "Canyon one", distance: "500 m in", ratings: [3, 3, 3, 3],
    text: "An even start to find your footing.",
    alt: "Pale sculpted rock walls opening to green jungle light above the river bed",
  },
  {
    name: "Canyon two", distance: "1,500 m in", ratings: [5, 4, 4, 4],
    text: "The toughest of the three.",
    alt: "A visitor sitting on a boulder beside rushing water, under tall amber rock walls",
  },
  {
    name: "Canyon three", distance: "2,500 m in", ratings: [4, 5, 3, 2],
    text: "The longest, with the calmest water.",
    alt: "A person meditating in a rock alcove above a still turquoise river",
  },
];

export const LAYERS = [
  { key: "pumice", name: "Pumice", text: "Light rock, full of gas bubbles." },
  { key: "glass", name: "Glass", text: "Magma that cooled in an instant." },
  { key: "lithic", name: "Lithic", text: "Broken pieces of the volcano itself." },
];

export type Experience = {
  name: string; price: string; unit: string; min: string; img: string; alt: string; text: string;
};

export const EXPERIENCES: Experience[] = [
  {
    name: "Canyon trekking", price: "300,000", unit: "per person", min: "From 1 person", img: "x-trek",
    alt: "Canyon trail between dark rock and sunlit orange trees",
    text: "Three canyons and the rice fields, in about 2 hours. Guide and meal included.",
  },
  {
    name: "Canyon swing", price: "200,000", unit: "per person", min: "From 1 person", img: "x-swing",
    alt: "Visitor in a long purple dress on a swing in front of the jungle",
    text: "Swing out over the jungle and the canyon. Guide and meal included.",
  },
  {
    name: "Village cycling", price: "600,000", unit: "per person", min: "From 1 person", img: "x-cycle",
    alt: "Cyclists and a guide stopping beside green rice fields",
    text: "Quiet lanes, rice paddies and temples. Guide and meal included.",
  },
  {
    name: "Barong & Kris dance", price: "150,000", unit: "per person", min: "From 2 people", img: "x-barong",
    alt: "Barong and Kris dancers in costume during a performance",
    text: "Good against evil, told in masks and live gamelan.",
  },
  {
    name: "Trekking & rafting", price: "1,250,000", unit: "per person", min: "From 2 people", img: "x-trekraft",
    alt: "Rafting crew in helmets and life vests on the river",
    text: "Ayung River in the morning, canyon after lunch. Hotel transfers included.",
  },
  {
    name: "Trekking & cycling", price: "1,250,000", unit: "per person", min: "From 2 people", img: "x-trekcycle",
    alt: "Cyclist beside a rice field under a wide sky",
    text: "Guwang village in the morning, canyon after lunch. Hotel transfers included.",
  },
  {
    name: "Trekking & ATV", price: "1,250,000", unit: "per person", min: "Ask us for group size", img: "x-atv",
    alt: "Smiling rider in an orange helmet on a quad bike in the jungle",
    text: "The canyon on foot, then jungle trails by quad bike.",
  },
];

export const VISIT = [
  { title: "Opening hours", text: "8.30 am to 4.30 pm. Mornings are quietest." },
  { title: "Bring", text: "Water shoes, sunscreen and dry clothes." },
  { title: "Ages 8 to 65", text: "Not suitable during pregnancy or for wheelchair users." },
  { title: "Pay on arrival", text: "Free cancellation up to 24 hours before." },
];

export const FAQ = [
  { q: "How far is it from Ubud?", a: "About 30 minutes by car from the town centre." },
  { q: "Is it suitable for beginners?", a: "Yes. You wade through shallow water and climb over some rocks, always with a certified guide." },
  { q: "Do you provide safety gear?", a: "Yes, helmets and life vests." },
  { q: "When is the best time to visit?", a: "April to October, when the water is clearest." },
];

export const PARTNERS = [
  { name: "Tripadvisor Travellers' Choice Awards 2024", img: "l-tripadvisor", w: 251, h: 260, href: "https://www.tripadvisor.co.id/Attraction_Review-g19140131-d8866501-Reviews-Beji_Guwang_Hidden_Canyon-Guwang_Sukawati_Gianyar_Regency_Bali.html" },
  { name: "Google reviews", img: "l-google", w: 360, h: 166, href: "https://g.co/kgs/GgqzL3c" },
  { name: "Klook", img: "l-klook", w: 158, h: 260, href: "https://www.klook.com/activity/24324-beji-guwang-hidden-canyon-trekking-experience-bali/" },
  { name: "Viator", img: "l-viator", w: 360, h: 221, href: "https://www.viator.com/tours/Ubud/Exploring-Beji-Guwang-hidden-canyon/d5467-130757P1" },
  { name: "Traveloka", img: "l-traveloka", w: 216, h: 260, href: "https://www.traveloka.com/id-id/activities/indonesia/product/hidden-canyon-beji-guwang-2001452622274" },
  { name: "Agoda", img: "l-agoda", w: 357, h: 260, href: "https://www.agoda.com/activities/detail?activityId=743282&cityId=17193" },
];
