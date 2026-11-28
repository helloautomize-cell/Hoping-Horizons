// lib/images.ts
// Real clinic and team photos, approved Nov 2026.
// Single source of truth: every page imports these images from here.
// Values (size, crop, alt, object-position) are approved by the clinic.
// Alt text is used verbatim.
// Use next/image with the JPG src; the matching .webp sits beside each file
// for places that cannot use next/image (OG images, emails). None of these
// belongs in a hero, so none gets `priority`; always set `sizes`.

export type SiteImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  objectPosition: string;
};

const clinic = (
  file: string,
  width: number,
  height: number,
  alt: string,
  objectPosition: string,
): SiteImage => ({
  src: `/images/clinic/${file}.jpg`,
  width,
  height,
  alt,
  objectPosition,
});

const team = (
  file: string,
  width: number,
  height: number,
  alt: string,
  objectPosition: string,
): SiteImage => ({
  src: `/images/team/${file}.jpg`,
  width,
  height,
  alt,
  objectPosition,
});

export const IMAGES = {
  // Dr. Pallavi
  drPallaviDeskPortrait: clinic(
    "dr-pallavi-desk-portrait",
    1836,
    2295,
    "Dr. Pallavi Rajhans at her desk in the consultation room at Hoping Horizons Clinic",
    "40% 45%",
  ),
  drPallaviHeadshotSquare: clinic(
    "dr-pallavi-headshot-square",
    1100,
    1100,
    "Dr. Pallavi Rajhans, consultant psychiatrist",
    "50% 35%",
  ),
  // Nov 2026 batch 2: her own photos, light retouch only (no AI face).
  drPallaviPortrait: clinic(
    "dr-pallavi-portrait",
    1200,
    1500,
    "Dr. Pallavi Rajhans in her consultation room at Hoping Horizons Clinic",
    "50% 30%",
  ),
  drPallaviInSession: clinic(
    "dr-pallavi-in-session",
    1200,
    1500,
    "Dr. Pallavi Rajhans listening during a consultation",
    "50% 25%",
  ),
  drPallaviTeaching: clinic(
    "dr-pallavi-teaching",
    1100,
    1375,
    "Dr. Pallavi Rajhans presenting at a training session",
    "50% 30%",
  ),

  // Clinic spaces
  consultationRoom: clinic(
    "consultation-room",
    2400,
    1600,
    "Dr. Pallavi's consultation room, with her desk and framed certificates, seen from the patient's chair",
    "50% 50%",
  ),
  consultationRoomWide: clinic(
    "consultation-room-wide",
    2400,
    996,
    "Dr. Pallavi's consultation room, with her desk and framed certificates, seen from the patient's chair",
    "50% 40%",
  ),
  psychotherapyRoom: clinic(
    "psychotherapy-room",
    2400,
    941,
    "The therapy room: a sofa, a small desk and calm wall art",
    "45% 60%",
  ),
  motherChildSpaceWide: clinic(
    "mother-child-space-wide",
    2400,
    1071,
    "A child-friendly corner with a bean bag, a rainbow rug, toys and books",
    "50% 60%",
  ),
  motherChildSpaceSquare: clinic(
    "mother-child-space-square",
    1600,
    1600,
    'A corner of the clinic with toys, books and a sign that reads "This is a safe space to be who you are"',
    "50% 50%",
  ),
  communityTrainingSession: clinic(
    "community-training-session",
    2400,
    1350,
    "Dr. Pallavi giving a mental health training session to a group of community workers",
    "60% 50%",
  ),

  // Psychologists
  khushiDuaPortrait: team(
    "khushi-dua-portrait",
    1122,
    1402,
    "Khushi Dua, clinical psychologist",
    "50% 30%",
  ),
  khushiDuaSquare: team(
    "khushi-dua-square",
    1122,
    1122,
    "Khushi Dua, clinical psychologist",
    "50% 30%",
  ),
  avleenKaurPortrait: team(
    "avleen-kaur-portrait",
    1122,
    1402,
    "Avleen Kaur, clinical psychologist associate",
    "50% 30%",
  ),
  avleenKaurSquare: team(
    "avleen-kaur-square",
    1122,
    1122,
    "Avleen Kaur, clinical psychologist associate",
    "50% 30%",
  ),
} as const satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof IMAGES;
