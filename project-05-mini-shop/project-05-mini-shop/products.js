/* Product catalog.
   Prices are stored in cents (750 = $7.50) so totals never suffer floating-point errors.
   To add a product, add one more object here. The page renders it automatically. */
const PRODUCTS = [
  { id: "sourdough", name: "Country sourdough", category: "Bread",  price: 750, emoji: "🍞", color: "#ffd23f", description: "Fermented for 24 hours, with a crackly crust." },
  { id: "baguette",  name: "Stone-baked baguette", category: "Bread", price: 400, emoji: "🥖", color: "#ffc9a3", description: "Crisp outside, airy inside. Best eaten today." },
  { id: "bagel",     name: "Sesame bagel",     category: "Bread",  price: 275, emoji: "🥯", color: "#9fd3ff", description: "Boiled, then baked, then loaded with seeds." },
  { id: "pretzel",   name: "Soft pretzel",     category: "Bread",  price: 325, emoji: "🥨", color: "#c4b5fd", description: "Chewy and salty, with a deep brown shine." },
  { id: "croissant", name: "Butter croissant", category: "Pastry", price: 375, emoji: "🥐", color: "#8ee3c0", description: "Laminated by hand into dozens of flaky layers." },
  { id: "pie",       name: "Apple hand pie",   category: "Pastry", price: 500, emoji: "🥧", color: "#ff9fb2", description: "Cinnamon apples in a buttery pocket of crust." },
  { id: "cupcake",   name: "Vanilla cupcake",  category: "Sweet",  price: 425, emoji: "🧁", color: "#ffd23f", description: "Soft crumb with a swirl of vanilla buttercream." },
  { id: "cookie",    name: "Brown butter cookie", category: "Sweet", price: 250, emoji: "🍪", color: "#ffc9a3", description: "Chewy in the middle, with chunks of dark chocolate." },
  { id: "donut",     name: "Glazed doughnut",  category: "Sweet",  price: 300, emoji: "🍩", color: "#9fd3ff", description: "Fried fresh each morning and glazed while warm." },
];
