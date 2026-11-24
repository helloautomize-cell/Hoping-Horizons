import { siteConfig } from "@/lib/site-config";

// humans.txt: who made the site and how. Plain text, linked from the footer.
export function GET() {
  const lines = [
    "/* TEAM */",
    `Site: ${siteConfig.name}`,
    `Doctors: ${siteConfig.doctors.pallavi.name} (${siteConfig.doctors.pallavi.role}); ${siteConfig.doctors.anish.name} (${siteConfig.doctors.anish.role})`,
    `Location: ${siteConfig.address.area}, ${siteConfig.address.city} ${siteConfig.address.pin}, India`,
    `Powered by: ${siteConfig.agency.name}`,
    `Agency site: ${siteConfig.agency.url}`,
    "",
    "/* SITE */",
    `Framework: Next.js, TypeScript`,
    `Languages: ${siteConfig.languages.join(", ")}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
