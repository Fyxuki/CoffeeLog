/* =====================================================================
   BEANS (the coffee journal)
   ---------------------------------------------------------------------
   Edit this file to add, remove or change coffees.

   HOW TO ADD A BEAN
   1. Copy one { ... } block below and paste it at the end of the list.
   2. Give it a unique `id` and set `roastery` to an id from
      roasteries.js. The bean then shows the roastery's city and links
      to its page automatically.
   3. Photo: put it in assets/beans/ named Beans-<next number>.jpg and
      set image to its path. Leave image: null to show a drawn placeholder.
   4. Not cupped yet? Set review: null.

   FIELDS
   id          unique text, used in links (#bean-<id>)
   name        coffee name
   roastery    roastery id (see roasteries.js)
   origin      { region, island }   island is used for the Origin filter
   process     Washed | Natural | Honey | Wet-hulled | Anaerobic natural | Blend
   variety     tree variety
   roast       Light | Medium-light | Medium | Medium-dark | Dark
   notes       tasting notes from the bag
   weight      grams;  price: Rupiah when logged (optional, can be null)
   logged      date added to the journal, "YYYY-MM-DD"
   image       path or null
   review      { score 0-100, aroma, acidity, body, flavor, aftertaste (1-10),
                 agtron "bean/ground", blind, bottomLine }  or null

   All entries below are SAMPLE data.
   ===================================================================== */

const BEANS = [
  {
    id: "gayo-wine-anaerobic", name: "Gayo Wine Anaerobic", roastery: "arunika",
    origin: { region: "Gayo Highlands", island: "Sumatra" },
    process: "Anaerobic natural", variety: "Ateng Super, Tim Tim", roast: "Light",
    notes: ["Red grape", "Cacao nib", "Clove"], weight: 200, price: 185000, logged: "2026-11-28",
    image: "assets/beans/Beans-1.jpg",
    review: { score: 93, aroma: 9, acidity: 9, body: 8, flavor: 9, aftertaste: 8, agtron: "62/80",
      blind: "Ripe red grape, cacao nib and a hint of clove. Juicy, wine-toned acidity; plush, syrupy body. Long grape and cacao finish.",
      bottomLine: "A fruit-forward Gayo for drinkers who like ferment-driven cups, kept clean." }
  },
  {
    id: "kintamani-natural", name: "Kintamani Natural", roastery: "cikini-sangrai",
    origin: { region: "Kintamani", island: "Bali" },
    process: "Natural", variety: "S795, Kopyol", roast: "Medium-light",
    notes: ["Mandarin", "Rum raisin", "Cocoa"], weight: 250, price: 160000, logged: "2026-11-15",
    image: "assets/beans/Beans-2.jpg",
    review: { score: 92, aroma: 9, acidity: 8, body: 9, flavor: 9, aftertaste: 8, agtron: "60/78",
      blind: "Mandarin, rum raisin and cocoa. Sweet citrus acidity; full, round body. Long, sweet orange-peel finish.",
      bottomLine: "Bright citrus and deep sweetness; works as filter or espresso." }
  },
  {
    id: "toraja-sapan-washed", name: "Toraja Sapan Washed", roastery: "seduh-timur",
    origin: { region: "Toraja", island: "Sulawesi" },
    process: "Washed", variety: "S795, Typica", roast: "Medium",
    notes: ["Red apple", "Caramel", "Clove"], weight: 200, price: 140000, logged: "2026-10-30",
    image: "assets/beans/Beans-3.jpg",
    review: { score: 91, aroma: 9, acidity: 8, body: 8, flavor: 9, aftertaste: 8, agtron: "56/72",
      blind: "Red apple, caramel and clove. Crisp, sweet acidity; smooth body. Caramel finish with a hint of spice.",
      bottomLine: "An elegant, spice-toned Sulawesi coffee." }
  },
  {
    id: "puntang-natural", name: "Puntang Natural", roastery: "kopi-lereng",
    origin: { region: "Mount Puntang", island: "Java" },
    process: "Natural", variety: "Typica, Lini S", roast: "Light",
    notes: ["Strawberry jam", "Jasmine", "Dark chocolate"], weight: 200, price: 165000, logged: "2026-11-20",
    image: "assets/beans/Beans-4.jpg",
    review: { score: 92, aroma: 9, acidity: 9, body: 8, flavor: 9, aftertaste: 8, agtron: "64/82",
      blind: "Strawberry jam, jasmine and dark chocolate. Lively berry acidity; satiny body. Chocolate and berry linger together.",
      bottomLine: "A showpiece natural from West Java." }
  },
  {
    id: "malabar-washed", name: "Malabar Washed", roastery: "kopi-lereng",
    origin: { region: "Mount Malabar", island: "Java" },
    process: "Washed", variety: "Lini S 795, Typica", roast: "Medium-light",
    notes: ["Toasted almond", "Orange peel", "Milk chocolate"], weight: 200, price: 105000, logged: "2026-09-12",
    image: "assets/beans/Beans-5.jpg",
    review: { score: 88, aroma: 8, acidity: 8, body: 7, flavor: 8, aftertaste: 7, agtron: "57/73",
      blind: "Toasted almond, orange peel and milk chocolate. Crisp acidity; light body. Nutty finish that fades fairly quickly.",
      bottomLine: "A friendly everyday washed Java." }
  },
  {
    id: "pangalengan-honey", name: "Pangalengan Yellow Honey", roastery: "ciumbuleuit-lab",
    origin: { region: "Pangalengan", island: "Java" },
    process: "Honey", variety: "Sigarar Utang", roast: "Light",
    notes: ["Pear", "Palm sugar", "Lemongrass"], weight: 150, price: 120000, logged: "2026-11-02",
    image: "assets/beans/Beans-6.jpg",
    review: { score: 90, aroma: 9, acidity: 8, body: 8, flavor: 9, aftertaste: 8, agtron: "61/78",
      blind: "Pear, palm sugar and lemongrass. Gentle, sweet acidity; creamy body. Clean palm-sugar finish.",
      bottomLine: "Sweet, tidy and easy to brew." }
  },
  {
    id: "braga-house-blend", name: "Braga House Blend", roastery: "sangrai-braga",
    origin: { region: "Gayo + Preanger", island: "Blend" },
    process: "Blend", variety: "Various", roast: "Medium-dark",
    notes: ["Cocoa", "Toffee", "Walnut"], weight: 250, price: 95000, logged: "2026-08-21",
    image: "assets/beans/Beans-7.jpg", review: null
  },
  {
    id: "lembang-typica", name: "Lembang Typica", roastery: "rumah-seduh",
    origin: { region: "Lembang", island: "Java" },
    process: "Washed", variety: "Typica", roast: "Light",
    notes: ["Black tea", "Peach", "Honey"], weight: 150, price: 130000, logged: "2026-10-18",
    image: "assets/beans/Beans-8.jpg",
    review: { score: 89, aroma: 8, acidity: 8, body: 8, flavor: 9, aftertaste: 8, agtron: "63/80",
      blind: "Black tea, peach and honey. Delicate acidity; silky body. Clean, sweet finish.",
      bottomLine: "Quiet and refined." }
  },
  {
    id: "sidikalang-mandheling", name: "Sidikalang Mandheling", roastery: "sangkuriang",
    origin: { region: "Sidikalang", island: "Sumatra" },
    process: "Wet-hulled", variety: "Sigarar Utang, Typica", roast: "Medium-dark",
    notes: ["Dark chocolate", "Cedar", "Sweet herbs"], weight: 250, price: 115000, logged: "2026-08-08",
    image: "assets/beans/Beans-9.jpg",
    review: { score: 88, aroma: 8, acidity: 7, body: 9, flavor: 8, aftertaste: 8, agtron: "48/62",
      blind: "Dark chocolate, cedar and sweet herbs. Low acidity; heavy, syrupy body. Long cocoa finish.",
      bottomLine: "What many people picture when they hear Sumatra." }
  },
  {
    id: "arka-espresso", name: "Arka Espresso No. 3", roastery: "arka-roastworks",
    origin: { region: "Bali + Toraja", island: "Blend" },
    process: "Blend", variety: "Various", roast: "Medium",
    notes: ["Caramel", "Orange zest", "Cocoa"], weight: 250, price: 110000, logged: "2026-07-30",
    image: "assets/beans/Beans-10.jpg", review: null
  },
  {
    id: "halimun-cikajang", name: "Cikajang Natural", roastery: "halimun-coffee",
    origin: { region: "Cikajang, Garut", island: "Java" },
    process: "Natural", variety: "Lini S, Abyssinia", roast: "Light",
    notes: ["Blueberry", "Rose", "Cacao"], weight: 150, price: 140000, logged: "2026-11-25",
    image: "assets/beans/Beans-11.jpg", review: null
  },
  {
    id: "pasundan-kerinci", name: "Kerinci Red Honey", roastery: "pasundan-kiln",
    origin: { region: "Kerinci", island: "Sumatra" },
    process: "Honey", variety: "Andungsari", roast: "Medium-light",
    notes: ["Dried apricot", "Honeycomb", "Cardamom"], weight: 200, price: 125000, logged: "2026-10-05",
    image: "assets/beans/Beans-12.jpg",
    review: { score: 90, aroma: 9, acidity: 8, body: 9, flavor: 9, aftertaste: 7, agtron: "60/77",
      blind: "Dried apricot, honeycomb and cardamom. Round, sweet-tart acidity; creamy body. Spice-toned finish.",
      bottomLine: "Sweet and spicy, lovely iced." }
  },
  {
    id: "wamena-baliem", name: "Wamena Baliem Washed", roastery: "arunika",
    origin: { region: "Wamena", island: "Papua" },
    process: "Washed", variety: "Typica", roast: "Light",
    notes: ["Peach", "Vanilla", "Black tea"], weight: 200, price: 175000, logged: "2026-11-10",
    image: "assets/beans/Beans-13.jpg",
    review: { score: 92, aroma: 9, acidity: 8, body: 8, flavor: 9, aftertaste: 9, agtron: "63/80",
      blind: "Peach, vanilla and black tea. Delicate floral acidity; silky body. Long, clean, sweet finish.",
      bottomLine: "A quiet, refined cup from Papua." }
  },
  {
    id: "senopati-bajawa", name: "Bajawa Natural", roastery: "senopati-roast",
    origin: { region: "Bajawa", island: "Flores" },
    process: "Natural", variety: "Typica, S795", roast: "Light",
    notes: ["Dark cherry", "Cocoa", "Brown spice"], weight: 200, price: 150000, logged: "2026-10-22",
    image: "assets/beans/Beans-14.jpg",
    review: { score: 91, aroma: 9, acidity: 8, body: 9, flavor: 9, aftertaste: 8, agtron: "62/80",
      blind: "Dark cherry, cocoa and brown spice. Rounded sweet acidity; syrupy body. Chocolate-cherry finish.",
      bottomLine: "Rich, sweet and very easy to drink." }
  },
  {
    id: "senopati-lintong", name: "Lintong Washed", roastery: "senopati-roast",
    origin: { region: "Lintong Nihuta", island: "Sumatra" },
    process: "Washed", variety: "Sigarar Utang", roast: "Light",
    notes: ["Brown sugar", "Lemon zest", "Black tea"], weight: 200, price: 125000, logged: "2026-09-28",
    image: "assets/beans/Beans-15.jpg", review: null
  },
  {
    id: "menteng-kopi-susu", name: "Teras Kopi Susu Blend", roastery: "teras-menteng",
    origin: { region: "Java + Sumatra", island: "Blend" },
    process: "Blend", variety: "Various", roast: "Dark",
    notes: ["Dark chocolate", "Molasses", "Roasted nuts"], weight: 500, price: 145000, logged: "2026-06-14",
    image: "assets/beans/Beans-16.jpg", review: null
  },
  {
    id: "batavia-ijen", name: "Ijen Natural Lot 7", roastery: "batavia-bean-lab",
    origin: { region: "Ijen Plateau", island: "Java" },
    process: "Natural", variety: "Typica", roast: "Light",
    notes: ["Mango", "Molasses", "Hibiscus"], weight: 200, price: 135000, logged: "2026-10-12",
    image: "assets/beans/Beans-17.jpg",
    review: { score: 90, aroma: 9, acidity: 8, body: 8, flavor: 9, aftertaste: 8, agtron: "61/79",
      blind: "Ripe mango, molasses and hibiscus. Sweet, juicy acidity; medium-full body. Tropical finish.",
      bottomLine: "Tropical and generous." }
  },
  {
    id: "kebayoran-gayo-gb", name: "Gayo Giling Basah", roastery: "kebayoran-kiln",
    origin: { region: "Gayo Highlands", island: "Sumatra" },
    process: "Wet-hulled", variety: "Abyssinia, Tim Tim", roast: "Medium",
    notes: ["Cedar", "Dark chocolate", "Tobacco leaf"], weight: 250, price: 120000, logged: "2026-09-03",
    image: "assets/beans/Beans-18.jpg",
    review: { score: 89, aroma: 8, acidity: 7, body: 9, flavor: 9, aftertaste: 8, agtron: "52/68",
      blind: "Cedar, dark chocolate and fresh tobacco leaf. Gentle acidity; full, velvety body. Earthy-sweet finish.",
      bottomLine: "Classic Sumatra character, done cleanly." }
  },
  {
    id: "cikini-kintamani-washed", name: "Kintamani Subak Washed", roastery: "cikini-sangrai",
    origin: { region: "Kintamani", island: "Bali" },
    process: "Washed", variety: "S795", roast: "Medium-light",
    notes: ["Tangerine", "Cane sugar", "Green tea"], weight: 200, price: 125000, logged: "2026-08-17",
    image: "assets/beans/Beans-19.jpg", review: null
  },
  {
    id: "pluit-kalosi", name: "Toraja Kalosi", roastery: "pluit-coffee",
    origin: { region: "Kalosi, Enrekang", island: "Sulawesi" },
    process: "Wet-hulled", variety: "S795", roast: "Medium-dark",
    notes: ["Dark chocolate", "Smoke", "Pipe tobacco"], weight: 250, price: 98000, logged: "2026-07-11",
    image: "assets/beans/Beans-20.jpg",
    review: { score: 86, aroma: 8, acidity: 7, body: 8, flavor: 8, aftertaste: 7, agtron: "46/60",
      blind: "Dark chocolate, smoke and pipe tobacco. Muted acidity; full body. Bittersweet finish.",
      bottomLine: "Bold and traditional." }
  },
  {
    id: "seduh-timur-flores", name: "Ngada Wet-Hulled", roastery: "seduh-timur",
    origin: { region: "Ngada", island: "Flores" },
    process: "Wet-hulled", variety: "Typica", roast: "Medium",
    notes: ["Molasses", "Hazelnut", "Earth"], weight: 200, price: 100000, logged: "2026-09-19",
    image: "assets/beans/Beans-21.jpg", review: null
  },
  {
    id: "batavia-robusta", name: "Temanggung Fine Robusta", roastery: "batavia-bean-lab",
    origin: { region: "Temanggung", island: "Java" },
    process: "Natural", variety: "Robusta", roast: "Medium",
    notes: ["Dark cocoa", "Peanut", "Brown sugar"], weight: 250, price: 85000, logged: "2026-11-30",
    image: "assets/beans/Beans-22.jpg", review: null
  }

  // ← ADD NEW BEANS HERE (remember the comma after the previous "}")
];
