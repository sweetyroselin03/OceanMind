import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const speciesData = [
  { scientificName: "Balaenoptera musculus", commonName: "Blue Whale", family: "Balaenopteridae", habitat: "Pelagic", conservationStatus: "Endangered", distribution: "Worldwide oceans", imageUrl: "https://images.unsplash.com/photo-1570481662006-a3a1374699e8?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Carcharodon carcharias", commonName: "Great White Shark", family: "Lamnidae", habitat: "Pelagic", conservationStatus: "Vulnerable", distribution: "Temperate and subtropical waters", imageUrl: "https://images.unsplash.com/photo-1560275669-46c5a88d6a4c?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Aurelia aurita", commonName: "Moon Jellyfish", family: "Ulmaridae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Cosmopolitan oceans", imageUrl: "https://images.unsplash.com/photo-1545671913-b89ac1b4ac10?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Chelonia mydas", commonName: "Green Sea Turtle", family: "Cheloniidae", habitat: "Pelagic / Neritic", conservationStatus: "Endangered", distribution: "Tropical and subtropical seas", imageUrl: "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Thunnus albacares", commonName: "Yellowfin Tuna", family: "Scombridae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Tropical and subtropical oceans", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Amphiprion ocellaris", commonName: "Clown Anemonefish", family: "Pomacentridae", habitat: "Benthic", conservationStatus: "Least Concern", distribution: "Indo-Pacific reefs", imageUrl: "https://images.unsplash.com/photo-1524704654690-b56c05c78a02?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Paracanthurus hepatus", commonName: "Blue Tang", family: "Acanthuridae", habitat: "Benthic", conservationStatus: "Least Concern", distribution: "Indo-Pacific coral reefs", imageUrl: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Hippocampus reidi", commonName: "Longsnout Seahorse", family: "Syngnathidae", habitat: "Demersal", conservationStatus: "Vulnerable", distribution: "Western Atlantic Ocean", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Galeocerdo cuvier", commonName: "Tiger Shark", family: "Carcharhinidae", habitat: "Pelagic / Demersal", conservationStatus: "Near Threatened", distribution: "Worldwide tropical and temperate waters", imageUrl: "https://images.unsplash.com/photo-1598977123418-45f04b01f1bb?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Manta birostris", commonName: "Giant Oceanic Manta Ray", family: "Mobulidae", habitat: "Pelagic", conservationStatus: "Endangered", distribution: "Worldwide tropical and subtropical waters", imageUrl: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Tursiops truncatus", commonName: "Common Bottlenose Dolphin", family: "Delphinidae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Worldwide temperate and tropical oceans", imageUrl: "https://images.unsplash.com/photo-1518887570146-0612132dd618?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Sphyrna mokarran", commonName: "Great Hammerhead Shark", family: "Sphyrnidae", habitat: "Pelagic / Demersal", conservationStatus: "Critically Endangered", distribution: "Worldwide coastal warm waters", imageUrl: "https://images.unsplash.com/photo-1560275669-46c5a88d6a4c?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Physeter macrocephalus", commonName: "Sperm Whale", family: "Physeteridae", habitat: "Pelagic", conservationStatus: "Vulnerable", distribution: "Worldwide ice-free waters", imageUrl: "https://images.unsplash.com/photo-1570481662006-a3a1374699e8?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Rhincodon typus", commonName: "Whale Shark", family: "Rhincodontidae", habitat: "Pelagic", conservationStatus: "Endangered", distribution: "Worldwide tropical and warm-temperate seas", imageUrl: "https://images.unsplash.com/photo-1568454537842-d933259bb258?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Dugong dugon", commonName: "Dugong", family: "Dugongidae", habitat: "Benthic / Coastal", conservationStatus: "Vulnerable", distribution: "Indo-West Pacific warm coastal waters", imageUrl: "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Orcinus orca", commonName: "Killer Whale (Orca)", family: "Delphinidae", habitat: "Pelagic", conservationStatus: "Data Deficient", distribution: "All oceans worldwide", imageUrl: "https://images.unsplash.com/photo-1550186088-680c35e585e5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Eretmochelys imbricata", commonName: "Hawksbill Sea Turtle", family: "Cheloniidae", habitat: "Pelagic / Neritic", conservationStatus: "Critically Endangered", distribution: "Tropical oceans", imageUrl: "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Pterois volitans", commonName: "Red Lionfish", family: "Scorpaenidae", habitat: "Benthic / Coral Reefs", conservationStatus: "Least Concern", distribution: "Indo-Pacific origin, invasive in Atlantic", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Xiphias gladius", commonName: "Swordfish", family: "Xiphiidae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Tropical and temperate oceans", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Grampus griseus", commonName: "Risso's Dolphin", family: "Delphinidae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Worldwide temperate and tropical waters", imageUrl: "https://images.unsplash.com/photo-1518887570146-0612132dd618?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Enhydra lutris", commonName: "Sea Otter", family: "Mustelidae", habitat: "Coastal", conservationStatus: "Endangered", distribution: "North Pacific Ocean", imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Istiophorus platypterus", commonName: "Indo-Pacific Sailfish", family: "Istiophoridae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Warm Indian and Pacific Oceans", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Carcharhinus melanopterus", commonName: "Blacktip Reef Shark", family: "Carcharhinidae", habitat: "Benthic / Coral Reefs", conservationStatus: "Vulnerable", distribution: "Indo-Pacific shallow waters", imageUrl: "https://images.unsplash.com/photo-1598977123418-45f04b01f1bb?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Synanceia verrucosa", commonName: "Reef Stonefish", family: "Synanceiidae", habitat: "Benthic / Coral Reefs", conservationStatus: "Least Concern", distribution: "Indo-Pacific waters", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Nautilus pompilius", commonName: "Chambered Nautilus", family: "Nautilidae", habitat: "Demersal / Deep Sea", conservationStatus: "Vulnerable", distribution: "Indo-Pacific deep slopes", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Aetobatus narinari", commonName: "Spotted Eagle Ray", family: "Aetobatidae", habitat: "Pelagic / Coastal", conservationStatus: "Endangered", distribution: "Global tropical coastal waters", imageUrl: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Sarda sarda", commonName: "Atlantic Bonito", family: "Scombridae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Atlantic Ocean, Mediterranean Sea", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Latimeria chalumnae", commonName: "West Indian Ocean Coelacanth", family: "Latimeriidae", habitat: "Deep Sea / Demersal", conservationStatus: "Critically Endangered", distribution: "Western Indian Ocean", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Chrysaora fuscescens", commonName: "Pacific Sea Nettle", family: "Pelagiidae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "East Pacific Ocean", imageUrl: "https://images.unsplash.com/photo-1545671913-b89ac1b4ac10?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Epinephelus striatus", commonName: "Nassau Grouper", family: "Serranidae", habitat: "Benthic", conservationStatus: "Critically Endangered", distribution: "Caribbean and Western Atlantic", imageUrl: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Acanthurus lineatus", commonName: "Lined Surgeonfish", family: "Acanthuridae", habitat: "Benthic / Coral Reefs", conservationStatus: "Least Concern", distribution: "Indo-Pacific shallow reefs", imageUrl: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Hapalochlaena maculosa", commonName: "Blue-ringed Octopus", family: "Octopodidae", habitat: "Benthic / Tide Pools", conservationStatus: "Least Concern", distribution: "Pacific Ocean coral reefs", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Cheilinus undulatus", commonName: "Humphead Wrasse", family: "Labridae", habitat: "Benthic / Coral Reefs", conservationStatus: "Endangered", distribution: "Indo-Pacific coral reefs", imageUrl: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Zanclus cornutus", commonName: "Moorish Idol", family: "Zanclidae", habitat: "Benthic / Coral Reefs", conservationStatus: "Least Concern", distribution: "Indo-Pacific reefs", imageUrl: "https://images.unsplash.com/photo-1524704654690-b56c05c78a02?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Chlamydoselachus anguineus", commonName: "Frilled Shark", family: "Chlamydoselachidae", habitat: "Deep Sea / Demersal", conservationStatus: "Least Concern", distribution: "Atlantic and Pacific deep waters", imageUrl: "https://images.unsplash.com/photo-1598977123418-45f04b01f1bb?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Dasyatis americana", commonName: "Southern Stingray", family: "Dasyatidae", habitat: "Benthic / Sandy Flats", conservationStatus: "Least Concern", distribution: "Subtropical Western Atlantic", imageUrl: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Megaptera novaeangliae", commonName: "Humpback Whale", family: "Balaenopteridae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Worldwide oceans", imageUrl: "https://images.unsplash.com/photo-1570481662006-a3a1374699e8?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Clupea harengus", commonName: "Atlantic Herring", family: "Clupeidae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "North Atlantic Ocean", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Hippocampus kuda", commonName: "Common Seahorse", family: "Syngnathidae", habitat: "Coastal / Seagrass", conservationStatus: "Vulnerable", distribution: "Indo-Pacific shallow coastal waters", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Stenella longirostris", commonName: "Spinner Dolphin", family: "Delphinidae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Worldwide tropical coastal waters", imageUrl: "https://images.unsplash.com/photo-1518887570146-0612132dd618?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Scomber scombrus", commonName: "Atlantic Mackerel", family: "Scombridae", habitat: "Pelagic", conservationStatus: "Least Concern", distribution: "Temperate Atlantic waters", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Gadus morhua", commonName: "Atlantic Cod", family: "Gadidae", habitat: "Demersal", conservationStatus: "Vulnerable", distribution: "North Atlantic cold waters", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Eudyptula minor", commonName: "Little Blue Penguin", family: "Spheniscidae", habitat: "Coastal / Pelagic", conservationStatus: "Least Concern", distribution: "Southern Australia and New Zealand", imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Octopus vulgaris", commonName: "Common Octopus", family: "Octopodidae", habitat: "Benthic", conservationStatus: "Least Concern", distribution: "Worldwide tropical and temperate seas", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Phocoena phocoena", commonName: "Harbour Porpoise", family: "Phocoenidae", habitat: "Coastal / Pelagic", conservationStatus: "Vulnerable", distribution: "Cold temperate Northern Hemisphere waters", imageUrl: "https://images.unsplash.com/photo-1518887570146-0612132dd618?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Salmo salar", commonName: "Atlantic Salmon", family: "Salmonidae", habitat: "Pelagic / Anadromous", conservationStatus: "Least Concern", distribution: "North Atlantic Ocean and spawning rivers", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Anarrhichthys ocellatus", commonName: "Wolf Eel", family: "Anarhichadidae", habitat: "Demersal", conservationStatus: "Least Concern", distribution: "North Pacific Ocean reef rocky cracks", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Mola mola", commonName: "Ocean Sunfish", family: "Molidae", habitat: "Pelagic", conservationStatus: "Vulnerable", distribution: "Worldwide temperate and tropical oceans", imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Pandalus borealis", commonName: "Northern Shrimp", family: "Pandalidae", habitat: "Benthic / Deep Water", conservationStatus: "Least Concern", distribution: "Cold parts of Atlantic and Pacific Oceans", imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80" },
  { scientificName: "Enypniastes eximia", commonName: "Headless Chicken Monster Jellyfish", family: "Pelagothuriidae", habitat: "Deep Sea / Benthopelagic", conservationStatus: "Least Concern", distribution: "Southern Ocean / deep seas globally", imageUrl: "https://images.unsplash.com/photo-1545671913-b89ac1b4ac10?auto=format&fit=crop&w=600&q=80" }
];

const regions = ["Arabian Sea", "Bay of Bengal", "Indian Ocean", "Lakshadweep Sea", "Andaman Sea"];
const oceanLocations = [
  { name: "Off Kochi Coast", coords: "9.93° N, 76.26° E" },
  { name: "Lakshadweep Basin", coords: "10.12° N, 72.84° E" },
  { name: "Mumbai High", coords: "19.42° N, 71.35° E" },
  { name: "Gulf of Mannar", coords: "8.98° N, 78.18° E" },
  { name: "Chennai Offshore", coords: "13.08° N, 80.27° E" },
  { name: "Visakhapatnam Slope", coords: "17.68° N, 83.21° E" },
  { name: "Andaman Trench", coords: "11.74° N, 92.74° E" },
  { name: "Bay of Bengal Center", coords: "15.00° N, 88.00° E" },
  { name: "Arabian Sea Central", coords: "15.00° N, 65.00° E" },
  { name: "South Indian Ocean", coords: "-2.00° N, 78.00° E" }
];

async function main() {
  console.log("Cleaning database...");
  await prisma.fishRecord.deleteMany();
  await prisma.species.deleteMany();
  await prisma.oceanParameter.deleteMany();
  await prisma.eDNARecord.deleteMany();
  await prisma.otolithRecord.deleteMany();
  await prisma.survey.deleteMany();
  await prisma.analyticsReport.deleteMany();
  await prisma.user.deleteMany();
  await prisma.dataset.deleteMany();

  console.log("Seeding Users...");
  const admin = await prisma.user.create({
    data: {
      name: "Dr. Srinivas Murthy",
      email: "srinivas.murthy@cmlre.gov.in",
      image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=150&q=80",
      role: "admin"
    }
  });

  const researcher = await prisma.user.create({
    data: {
      name: "Dr. Ananya Roy",
      email: "ananya.roy@cmlre.gov.in",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
      role: "researcher"
    }
  });

  console.log("Seeding 50 Species...");
  const createdSpeciesList = [];
  for (const s of speciesData) {
    const species = await prisma.species.create({ data: s });
    createdSpeciesList.push(species);
  }

  console.log("Seeding 100 Fish Records...");
  for (let i = 0; i < 100; i++) {
    const randomSpecies = createdSpeciesList[Math.floor(Math.random() * createdSpeciesList.length)];
    const randomRegion = regions[Math.floor(Math.random() * regions.length)];
    const abundance = Math.floor(Math.random() * 800) + 50; // 50 to 850
    // Generate dates over the last 12 months
    const date = new Date();
    date.setMonth(date.getMonth() - Math.floor(Math.random() * 12));
    date.setDate(date.getDate() - Math.floor(Math.random() * 28));

    await prisma.fishRecord.create({
      data: {
        speciesId: randomSpecies.id,
        region: randomRegion,
        abundance: abundance,
        date: date
      }
    });
  }

  console.log("Seeding 100 Ocean Parameters...");
  for (let i = 0; i < 100; i++) {
    const loc = oceanLocations[Math.floor(Math.random() * oceanLocations.length)];
    // Base temperature on location and season
    const baseTemp = loc.name.includes("South") ? 22 : 27;
    const temperature = Number((baseTemp + (Math.random() * 6 - 3)).toFixed(2));
    const salinity = Number((34.5 + (Math.random() * 2 - 1)).toFixed(2));
    const oxygen = Number((4.5 + (Math.random() * 2 - 1)).toFixed(2));
    const chlorophyll = Number((0.5 + Math.random() * 2.5).toFixed(2));
    const currentSpeed = Number((0.2 + Math.random() * 1.5).toFixed(2));

    const timestamp = new Date();
    timestamp.setMonth(timestamp.getMonth() - Math.floor(Math.random() * 12));
    timestamp.setDate(timestamp.getDate() - Math.floor(Math.random() * 28));

    await prisma.oceanParameter.create({
      data: {
        location: `${loc.name} (${loc.coords})`,
        temperature,
        salinity,
        oxygen,
        chlorophyll,
        currentSpeed,
        timestamp
      }
    });
  }

  console.log("Seeding 20 eDNA Records...");
  const dnaPool = [
    { name: "Thunnus albacares", seq: "ATGTTCATCGACCGTCCAACCCTACGAGCAGTATTCTTCACAGCATTGGCTGCAGCT" },
    { name: "Carcharodon carcharias", seq: "ATGCGCTCGACCGTCCTACCCGAAGCAGCTGTCTTCACAGCACTGGCCGGGGCT" },
    { name: "Balaenoptera musculus", seq: "ATGGCCATCGAACGCCCAACACTAAGAGCCGTGCTTTTCACAGTACTTGCTGCAGCT" },
    { name: "Chelonia mydas", seq: "ATGAACATCGACCGTCCAACCCTACGAGCAGTATTCTTCACAGCATTGGCTGCAGCT" },
    { name: "Amphiprion ocellaris", seq: "ATGTTCATCGACCGTCCAACCCTACGAGCAGTATTCTTCACAGCATTGGCTGCAGCT" },
    { name: "Megaptera novaeangliae", seq: "ATGGCCATCGAACGCCCAACACTAAGAGCCGTGCTTTTCACAGTACTTGCTGCAGCT" },
    { name: "Octopus vulgaris", seq: "ATGCGCTCGACCGTCCTACCCGAAGCAGCTGTCTTCACAGCACTGGCCGGGGCT" },
    { name: "Orcinus orca", seq: "ATGGCCATCGAACGCCCAACACTAAGAGCCGTGCTTTTCACAGTACTTGCTGCAGCT" },
    { name: "Mola mola", seq: "ATGTTCATCGACCGTCCAACCCTACGAGCAGTATTCTTCACAGCATTGGCTGCAGCT" },
    { name: "Sphyrna mokarran", seq: "ATGCGCTCGACCGTCCTACCCGAAGCAGCTGTCTTCACAGCACTGGCCGGGGCT" }
  ];

  for (let i = 0; i < 20; i++) {
    const blueprint = dnaPool[Math.floor(Math.random() * dnaPool.length)];
    // Add minor random mutations to sequence
    let seq = blueprint.seq;
    if (Math.random() > 0.5) {
      const idx = Math.floor(Math.random() * seq.length);
      const bases = ["A", "T", "C", "G"];
      seq = seq.substring(0, idx) + bases[Math.floor(Math.random() * 4)] + seq.substring(idx + 1);
    }
    const similarityScore = Number((95 + Math.random() * 5).toFixed(2));
    
    const detectedAt = new Date();
    detectedAt.setMonth(detectedAt.getMonth() - Math.floor(Math.random() * 6));

    await prisma.eDNARecord.create({
      data: {
        speciesName: blueprint.name,
        sequence: seq,
        similarityScore,
        detectedAt
      }
    });
  }

  console.log("Seeding 20 Otolith Records...");
  const otolithSpecies = [
    "Thunnus albacares", "Clupea harengus", "Gadus morhua", "Salmo salar", 
    "Scomber scombrus", "Sarda sarda", "Xiphias gladius"
  ];
  const otolithImages = [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=400&q=80"
  ];

  for (let i = 0; i < 20; i++) {
    const species = otolithSpecies[Math.floor(Math.random() * otolithSpecies.length)];
    const imageUrl = otolithImages[Math.floor(Math.random() * otolithImages.length)];
    const classificationConfidence = Number((0.75 + Math.random() * 0.24).toFixed(3));

    await prisma.otolithRecord.create({
      data: {
        species,
        imageUrl,
        classificationConfidence
      }
    });
  }

  console.log("Seeding Surveys...");
  const surveys = [
    { surveyName: "Sagar Kanya Cruise SK-384", location: "Southeast Arabian Sea", date: new Date("2025-10-15") },
    { surveyName: "CMLRE Coastal Biodiversity Survey", location: "Gulf of Mannar Reefs", date: new Date("2025-11-20") },
    { surveyName: "Bay of Bengal Deep Sea Trailing", location: "Andaman Trench", date: new Date("2026-01-05") },
    { surveyName: "FORV Sagar Sampada Cruise SS-409", location: "South Indian Ocean", date: new Date("2026-03-12") },
    { surveyName: "EEZ Pelagic Resource Assessment", location: "Lakshadweep Sea", date: new Date("2026-05-18") }
  ];

  for (const surv of surveys) {
    await prisma.survey.create({ data: surv });
  }

  console.log("Seeding Analytics Reports...");
  const reports = [
    { title: "Arabian Sea Warm Pool Thermal Anomalies", summary: "This scientific brief documents a 1.2°C temperature increase in the Arabian Sea upper mixed layer during the pre-monsoon period. High salinity cores were observed drifting northward, impacting spawning timelines of pelagic species like Yellowfin Tuna and Indian Mackerel. Continuous telemetry and CTD tracking are recommended to monitor the thermocline depth." },
    { title: "eDNA Taxonomy Census: Lakshadweep Reef Health", summary: "Using molecular biodiversity indicators, water samples collected at depth profiles of 10m to 50m were run through high-throughput sequencing. Results reveal high species richness of Scombridae and Acanthuridae. Two sequences matched critically endangered Sea Turtles, confirming active migratory pathways near Kavaratti Island." },
    { title: "Otolith Morphology Classification Report", summary: "Automated analysis of otolith shape indices (circularity, aspect ratio, rectangularity) from Sagitta earstones collected in the Bay of Bengal shows a classification accuracy of 92.5% across five commercial species. The model effectively separates sub-populations of Gadus morhua, indicating localized nursery zones." }
  ];

  for (const rep of reports) {
    await prisma.analyticsReport.create({ data: rep });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
