/* =====================================================================
   ROASTERIES
   ---------------------------------------------------------------------
   Edit this file to add, remove or change roasteries.

   HOW TO ADD A ROASTERY
   1. Copy one line below and paste it at the end of the list.
   2. Give it a unique `id` (lowercase, no spaces). Beans link to a
      roastery through this id.
   3. Photo: put it in assets/roastery/ named Roastery-<next number>.jpg
      and set image to its path. Leave image: null for a drawn placeholder.

   FIELDS
   id, name, city ("Bandung" | "Jakarta" | add new cities freely),
   area (neighbourhood), since (year opened), image (path or null),
   about (one or two sentences)

   All entries below are SAMPLE data (fictional roasteries).
   ===================================================================== */

const ROASTERIES = [
  // ---- Bandung ----
  { id: "kopi-lereng",      name: "Kopi Lereng",           city: "Bandung", area: "Dago",         since: 2017, image: "assets/roastery/Roastery-1.jpg", about: "Small-batch roaster focused on West Java farms around Mount Puntang and Malabar." },
  { id: "sangrai-braga",    name: "Sangrai Braga",         city: "Bandung", area: "Braga",        since: 2015, image: "assets/roastery/Roastery-2.jpg", about: "Roastery and slow-bar in an old Braga shophouse, known for naturals." },
  { id: "halimun-coffee",   name: "Halimun Coffee",        city: "Bandung", area: "Pasteur",      since: 2019, image: "assets/roastery/Roastery-3.jpg", about: "Roasts light for filter; rotates a new Java micro-lot every month." },
  { id: "arka-roastworks",  name: "Arka Roastworks",       city: "Bandung", area: "Riau",         since: 2018, image: "assets/roastery/Roastery-4.jpg", about: "Espresso-first roaster supplying cafés across Bandung." },
  { id: "rumah-seduh",      name: "Rumah Seduh Lembang",   city: "Bandung", area: "Lembang",      since: 2020, image: "assets/roastery/Roastery-5.jpg", about: "Hillside roastery with its own small Typica garden." },
  { id: "sangkuriang",      name: "Sangkuriang Roastery",  city: "Bandung", area: "Cihampelas",   since: 2016, image: "assets/roastery/Roastery-6.jpg", about: "Classic medium roasts and Sumatra wet-hulled coffees." },
  { id: "ciumbuleuit-lab",  name: "Ciumbuleuit Coffee Lab", city: "Bandung", area: "Ciumbuleuit", since: 2021, image: "assets/roastery/Roastery-7.jpg", about: "Experimental processing partner for farmers in Pangalengan." },
  { id: "pasundan-kiln",    name: "Pasundan Kiln",         city: "Bandung", area: "Buah Batu",    since: 2014, image: "assets/roastery/Roastery-8.jpg", about: "One of the older independent roasters in the south of the city." },

  // ---- Jakarta ----
  { id: "arunika",          name: "Arunika Sangrai",       city: "Jakarta", area: "Kemang",       since: 2015, image: "assets/roastery/Roastery-9.jpg", about: "Roasts coffees from across the archipelago, strong on Gayo and Papua." },
  { id: "senopati-roast",   name: "Senopati Roast Co.",    city: "Jakarta", area: "Senopati",     since: 2017, image: "assets/roastery/Roastery-10.jpg", about: "Bright, light roasts for pour-over and competition brewing." },
  { id: "teras-menteng",    name: "Kopi Teras Menteng",    city: "Jakarta", area: "Menteng",      since: 2013, image: "assets/roastery/Roastery-11.jpg", about: "Heritage-house café and roastery; house blends for kopi susu." },
  { id: "batavia-bean-lab", name: "Batavia Bean Lab",      city: "Jakarta", area: "Kota Tua",     since: 2019, image: "assets/roastery/Roastery-12.jpg", about: "Roastery and cupping school near the old town." },
  { id: "kebayoran-kiln",   name: "Kebayoran Kiln",        city: "Jakarta", area: "Kebayoran Baru", since: 2018, image: "assets/roastery/Roastery-13.jpg", about: "Roasts to order for offices and home brewers." },
  { id: "cikini-sangrai",   name: "Cikini Sangrai",        city: "Jakarta", area: "Cikini",       since: 2016, image: "assets/roastery/Roastery-14.jpg", about: "Focuses on Bali and Flores coffees from cooperative mills." },
  { id: "pluit-coffee",     name: "Pantai Utara Coffee",   city: "Jakarta", area: "Pluit",        since: 2020, image: "assets/roastery/Roastery-15.jpg", about: "North Jakarta roaster with a love for Sulawesi coffees." },
  { id: "seduh-timur",      name: "Seduh Timur",           city: "Jakarta", area: "Kelapa Gading", since: 2016, image: "assets/roastery/Roastery-16.jpg", about: "Specialises in eastern Indonesia: Toraja, Flores and Papua." }

  // ← ADD NEW ROASTERIES HERE (comma after the previous line)
];
