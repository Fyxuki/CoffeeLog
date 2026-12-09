/* =====================================================================
   TASTE FAMILIES (used by the "Taste" dropdown on the Beans page)
   ---------------------------------------------------------------------
   Each family lists words to look for in a bean's `notes`. A bean
   belongs to a family when any of its tasting notes contains one of
   the words at the start of a word (not case-sensitive). A bean can be in several families.

   New bean with a note that fits no family? Add the word to the
   closest family below, or add a new family line.
   ===================================================================== */

const TASTES = [
  { id: "fruity",    name: "Fruity",            words: ["berr", "grape", "strawberry", "raspberry", "blackcurrant", "cranberry", "cherry", "apple", "pear", "peach", "apricot", "mango", "raisin", "banana", "pineapple", "passion", "lychee", "melon", "guava", "starfruit", "mangosteen", "tomato", "stone fruit", "tropical", "dried fruit", "jam"] },
  { id: "citrus",    name: "Citrus",            words: ["mandarin", "orange", "lemon", "tangerine", "lime", "pomelo", "citrus"] },
  { id: "floral",    name: "Floral",            words: ["jasmine", "rose", "hibiscus", "floral", "osmanthus"] },
  { id: "chocolate", name: "Chocolate & cocoa", words: ["chocolate", "cocoa", "cacao"] },
  { id: "sweet",     name: "Caramel & sugar",   words: ["caramel", "toffee", "sugar", "honey", "molasses", "vanilla", "candy", "nougat", "ice cream", "sorbet", "sweet"] },
  { id: "nutty",     name: "Nutty",             words: ["almond", "nut", "pistachio", "cashew", "peanut", "sesame", "cereal"] },
  { id: "spice",     name: "Spice & herbal",    words: ["clove", "nutmeg", "spice", "herb"] },
  { id: "tea",       name: "Tea-like",          words: ["tea", "oolong"] },
  { id: "earthy",    name: "Earthy & smoky",    words: ["earth", "smoke", "tobacco", "cedar"] }
];
