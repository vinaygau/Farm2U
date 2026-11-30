export const FARMS_TO_HOUSE_KB = {
  about: {
    name: "Farms to House",
    tagline: "Direct from farms to your doorstep, cutting out middlemen.",
    mission: "To support local farmers by giving them direct access to consumers, ensuring fresher produce, higher farmer earnings, and fairer prices for households."
  },
  faq: [
    {
      q: "What is Farms to House?",
      a: "Farms to House is an agrotech platform connecting local farmers directly with consumers. You get fresh produce harvested daily, and farmers earn 20-30% more by cutting out traditional middlemen."
    },
    {
      q: "Where do you deliver?",
      a: "We currently deliver to major residential clusters across Local area, Local area, Local area, Local area, GJ, and Chennai. Check availability by typing your location in the header search."
    },
    {
      q: "How does the delivery process work?",
      a: "Once you place an order, the request goes directly to the farmer. The produce is harvested fresh, packed organically, and shipped via our temperature-controlled logistic partners. Most deliveries arrive by next morning."
    },
    {
      q: "Is delivery free?",
      a: "Yes, delivery is completely free for all orders above ₹499. For orders below ₹499, a flat delivery fee of ₹40 is applied."
    },
    {
      q: "What payment methods are supported?",
      a: "We accept all major UPI payments (Google Pay, PhonePe, Paytm), Credit/Debit cards, Net Banking, and Cash on Delivery (COD)."
    },
    {
      q: "Can I cancel my order?",
      a: "Yes, you can cancel your order at any time before it leaves the farm (status: 'Pending' or 'Processing'). Once it is in transit, cancellation is not possible."
    },
    {
      q: "Are the products organic?",
      a: "We list both 'Organic' (certified chemical-free) and 'Natural' (grown using natural compost and biopesticides) products. Check the green 'Organic' or orange 'Natural' badge on each item card."
    },
    {
      q: "How can farmers join?",
      a: "Farmers can click the 'Farmer' tab in the navigation bar to sign up, list their produce, monitor soil health telemetry via our IoT integration, and access community micro-finance campaigns."
    },
    {
      q: "Do you support B2B or wholesale orders?",
      a: "Yes, businesses can navigate to the 'Business' tab to request custom bulk quotes for restaurants, hotels, and grocery stores. We offer specialized wholesale auction lots."
    }
  ],
  policies: {
    delivery: {
      standardFee: 40,
      freeThreshold: 499,
      schedule: "Orders placed before 8 PM are harvested and delivered by next morning (before 8 AM).",
      tracking: "Real-time logistics tracking is available inside your profile dashboard under Active Orders."
    },
    cancellation: {
      rule: "Full refund if cancelled before dispatch. No refunds for cancellation requests made during transit."
    },
    refunds: {
      rule: "If any item is damaged or stale, request a refund with a photo via support within 4 hours of delivery. The amount is credited directly back to your original payment mode."
    }
  }
};
