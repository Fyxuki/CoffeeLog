/* =====================================================================
   TASTE FAMILIES (used by the "Taste" dropdown on the Beans page)
   ---------------------------------------------------------------------
   Each family lists words to look for in a bean's `notes`. A bean
   belongs to a family when any of its tasting notes contains one of
   the words (not case-sensitive). A bean can be in several families.

   New bean with a note that fits no family? Add the word to the
   closest family below, or add a new family line.
   ===================================================================== */

const TASTES = [
  { id: "fruity",    name: "Fruity",            words: ["grape", "strawberry", "blueberry", "cherry", "apple", "pear", "peach", "apricot", "mango", "raisin", "jam"] },
  { id: "citrus",    name: "Citrus",            words: ["mandarin", "orange", "lemon", "tangerine", "lime"] },
  { id: "floral",    name: "Floral",            words: ["jasmine", "rose", "hibiscus", "floral"] },
  { id: "chocolate", name: "Chocolate & cocoa", words: ["chocolate", "cocoa", "cacao"] },
  { id: "sweet",     name: "Caramel & sugar",   words: ["caramel", "toffee", "sugar", "honey", "molasses", "vanilla", "rum"] },
  { id: "nutty",     name: "Nutty",             words: ["almond", "walnut", "nut", "hazelnut", "peanut"] },
  { id: "spice",     name: "Spice & herbal",    words: ["clove", "cardamom", "spice", "herb", "lemongrass"] },
  { id: "tea",       name: "Tea-like",          words: ["tea"] },
  { id: "earthy",    name: "Earthy & smoky",    words: ["earth", "smoke", "tobacco", "cedar"] }
];
