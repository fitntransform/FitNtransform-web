import { getDb } from "../api/queries/connection";
import { packages } from "./schema";

const seedPackages = [
  {
    name: "Active Rehab Sessions",
    slug: "active-rehab",
    description: "6 sessions 1-1 valid for 1 month. Reclaim your strength. Restore your movement. Correct root causes of injuries, improve posture, rebuild mobility, reactivate weak muscles.",
    priceAed: 2500,
    sessionCount: 6,
    duration: "1 hour",
    validity: "1 month",
    image: "/prof-service-1.jpg",
    sortOrder: 1,
  },
  {
    name: "Mobility & Flexibility Program",
    slug: "mobility-flexibility",
    description: "24 sessions valid for 4 months. Move freely. Live fully. Improve joint mobility, relieve stiffness, enhance posture, boost sports performance.",
    priceAed: 6000,
    sessionCount: 24,
    duration: "1 hour",
    validity: "4 months",
    image: "/prof-service-2.jpg",
    sortOrder: 2,
  },
  {
    name: "PT 1-1 Session (3x per week)",
    slug: "pt-3x-week",
    description: "12 sessions 1-1 valid for 45 days. Your fitness journey, tailored just for you. Customized workouts, one-to-one guidance, motivation every step of the way.",
    priceAed: 3800,
    sessionCount: 12,
    duration: "1 hour",
    validity: "45 days",
    image: "/prof-service-3.jpg",
    sortOrder: 3,
  },
  {
    name: "PT 1-1 Session (2x per week)",
    slug: "pt-2x-week",
    description: "8 sessions 1-1 valid for 30 days. Consistent progress on a balanced schedule. Full-body strength and conditioning, form correction, flexibility work.",
    priceAed: 2556,
    sessionCount: 8,
    duration: "1 hour",
    validity: "30 days",
    image: "/prof-service-pt2x.jpg",
    sortOrder: 4,
  },
  {
    name: "PT Couple 1-1 (2x per week)",
    slug: "pt-couple",
    description: "16 sessions (2 per week) valid for 30 days. Train together. Transform together. Programs tailored to both fitness levels, partner-based exercises.",
    priceAed: 4382,
    sessionCount: 16,
    duration: "1 hour",
    validity: "30 days",
    image: "/prof-service-couple.jpg",
    sortOrder: 5,
  },
  {
    name: "Myofascial Release Sessions",
    slug: "myofascial-release",
    description: "6 sessions 1-1 valid for 1 month. Release tension. Restore movement. Reclaim comfort. Deep fascia release, chronic pain relief, improved range of motion.",
    priceAed: 2500,
    sessionCount: 6,
    duration: "1 hour",
    validity: "1 month",
    image: "/prof-service-fascia.jpg",
    sortOrder: 6,
  },
];

async function seed() {
  const db = getDb();
  console.log("Seeding packages...");

  for (const pkg of seedPackages) {
    await db.insert(packages).values(pkg).onDuplicateKeyUpdate({
      set: { name: pkg.name, description: pkg.description, priceAed: pkg.priceAed, sessionCount: pkg.sessionCount },
    });
  }

  console.log(`Seeded ${seedPackages.length} packages.`);
}

seed().catch(console.error);
